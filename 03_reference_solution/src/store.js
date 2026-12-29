/**
 * DOM-free multi-table ordering store & KDS state machine for 山海小馆.
 * Supports T01-T12 + TAKEOUT + DELIVERY, table transfer/merge, idempotent checkout,
 * strict status transitions, sales breakdown, and UTF-8 receipt export.
 */

import {
  buildSkuSignature,
  computeCartLineTotalFen,
  computeOrderTotals,
  findBestCouponCombo,
} from "./pricing.js";

export const ORDER_TRANSITIONS = {
  draft: ["submitted"],
  submitted: ["cooking", "cancelled"],
  cooking: ["served"],
  served: ["paid"],
  paid: [],
  cancelled: [],
};

export const STATUS_LABELS = {
  draft: "草稿",
  submitted: "已下单",
  cooking: "后厨制作",
  served: "已出餐",
  paid: "已结账",
  cancelled: "已撤单",
};

export function makeDefaultTableState(tableId, seats = 2, diningMode = "dine_in") {
  return {
    tableId,
    diningMode,
    guestCount: Math.max(1, Math.min(seats, 2)),
    waiveTeaFee: false,
    orderNote: "",
    items: [],
    selectedCouponIds: [],
    checkoutToken: `${tableId}-${Date.now().toString(36)}-1`,
    tokenSeq: 1,
  };
}

export function createInitialState(menuData) {
  const tables = {};
  for (const t of menuData.tables) {
    tables[t.id] = makeDefaultTableState(t.id, t.seats, "dine_in");
  }
  tables.TAKEOUT = makeDefaultTableState("TAKEOUT", 1, "takeout");
  tables.DELIVERY = makeDefaultTableState("DELIVERY", 1, "delivery");

  return {
    activeTableId: "T03",
    tables,
    orders: [],
    orderSeq: 1001,
    excludedAllergens: [],
    allergenMode: "warn", // "warn" | "hide"
    activeCategory: "combo",
    searchQuery: "",
    spiceFilter: "all",
    tagFilter: "all",
    hideSoldOut: false,
    sortBy: "default",
    version: 1,
  };
}

export function getActiveCart(state) {
  return state.tables[state.activeTableId];
}

export function addLineToTable(state, tableId, entry) {
  const cart = state.tables[tableId];
  if (!cart) throw new Error(`Unknown tableId: ${tableId}`);
  const sig = buildSkuSignature(entry);
  const existing = cart.items.find((l) => l.signature === sig);
  const qty = Math.max(1, entry.qty || 1);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({
      lineId: `L-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      signature: sig,
      itemId: entry.itemId,
      name: entry.name,
      category: entry.category,
      artKey: entry.artKey || "default",
      unitFen: entry.unitFen,
      baseFen: entry.baseFen,
      packagingFeeFen: entry.packagingFeeFen || 0,
      qty,
      selectedSpecs: entry.selectedSpecs || {},
      selectedAddons: entry.selectedAddons || [],
      comboSelections: entry.comboSelections || {},
      specLabels: entry.specLabels || [],
      addonLabels: entry.addonLabels || [],
      comboLabels: entry.comboLabels || [],
      allergens: entry.allergens || [],
      note: (entry.note || "").trim(),
      guestTag: (entry.guestTag || "").trim(),
    });
  }
  return cart;
}

export function updateLineQty(state, tableId, lineId, delta) {
  const cart = state.tables[tableId];
  if (!cart) return;
  const idx = cart.items.findIndex((l) => l.lineId === lineId);
  if (idx === -1) return;
  cart.items[idx].qty += delta;
  if (cart.items[idx].qty <= 0) {
    cart.items.splice(idx, 1);
  }
}

export function clearTableCart(state, tableId) {
  const cart = state.tables[tableId];
  if (!cart) return;
  cart.items = [];
  cart.selectedCouponIds = [];
  cart.orderNote = "";
  cart.tokenSeq += 1;
  cart.checkoutToken = `${tableId}-${Date.now().toString(36)}-${cart.tokenSeq}`;
}

export function transferOrMergeTable(state, fromId, toId) {
  if (fromId === toId) throw new Error("源桌台与目标桌台不能相同");
  if (!state.tables[fromId] || !state.tables[toId]) throw new Error("桌台不存在");
  const from = state.tables[fromId];
  const to = state.tables[toId];
  if (from.items.length === 0) throw new Error("当前桌台购物车为空，无需转台/合台");

  const mode = to.items.length === 0 ? "transfer" : "merge";
  let mergedCount = 0;
  for (const item of from.items) {
    const existing = to.items.find((l) => l.signature === item.signature);
    if (existing) {
      existing.qty += item.qty;
      mergedCount += 1;
    } else {
      to.items.push({ ...item });
    }
  }
  if (mode === "transfer") {
    to.guestCount = from.guestCount;
    to.orderNote = from.orderNote;
    to.selectedCouponIds = [...from.selectedCouponIds];
    to.waiveTeaFee = from.waiveTeaFee;
  } else if (from.orderNote) {
    to.orderNote = [to.orderNote, `[合台${fromId}] ${from.orderNote}`].filter(Boolean).join("；");
  }
  clearTableCart(state, fromId);
  state.activeTableId = toId;
  return { mode, fromId, toId, mergedCount };
}

export function applyBestCoupons(state, tableId, menuData) {
  const cart = state.tables[tableId];
  if (!cart) return { couponIds: [], totals: null };
  const best = findBestCouponCombo(
    cart.items,
    { diningMode: cart.diningMode, guestCount: cart.guestCount, waiveTeaFee: cart.waiveTeaFee },
    menuData.coupons,
    menuData.store.rules
  );
  cart.selectedCouponIds = best.couponIds;
  return best;
}

export function submitOrder(state, tableId, menuData, tokenOverride = null, nowIso = null) {
  const cart = state.tables[tableId];
  if (!cart) throw new Error(`Unknown tableId: ${tableId}`);
  const token = tokenOverride || cart.checkoutToken;

  // Idempotency check
  const existing = state.orders.find((o) => o.checkoutToken === token);
  if (existing) {
    return { duplicate: true, order: existing };
  }

  if (cart.items.length === 0) {
    throw new Error("购物车为空，无法下单");
  }

  const opts = { diningMode: cart.diningMode, guestCount: cart.guestCount, waiveTeaFee: cart.waiveTeaFee };
  const totals = computeOrderTotals(cart.items, opts, menuData.coupons, cart.selectedCouponIds, menuData.store.rules);
  const createdAt = nowIso || new Date().toISOString();
  const orderNo = `SH-${createdAt.slice(0, 10).replace(/-/g, "")}-${state.orderSeq}`;
  state.orderSeq += 1;

  const order = {
    orderNo,
    checkoutToken: token,
    tableId,
    diningMode: cart.diningMode,
    guestCount: cart.guestCount,
    orderNote: cart.orderNote,
    status: "submitted",
    createdAt,
    history: [{ status: "submitted", at: createdAt }],
    items: cart.items.map((l) => ({ ...l, lineTotalFen: computeCartLineTotalFen(l) })),
    totals,
  };

  state.orders.unshift(order);
  clearTableCart(state, tableId);
  return { duplicate: false, order };
}

export function transitionOrder(state, orderNo, nextStatus, nowIso = null) {
  const order = state.orders.find((o) => o.orderNo === orderNo);
  if (!order) throw new Error(`Order not found: ${orderNo}`);
  const allowed = ORDER_TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new Error(`非法状态流转: ${order.status} -> ${nextStatus}`);
  }
  const at = nowIso || new Date().toISOString();
  order.status = nextStatus;
  order.history.push({ status: nextStatus, at });
  return order;
}

export function computeCategorySales(orders, categories) {
  const map = new Map(categories.map((c) => [c.id, { id: c.id, name: c.short || c.name, revenueFen: 0, qty: 0 }]));
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    for (const line of o.items) {
      const bucket = map.get(line.category);
      if (bucket) {
        bucket.revenueFen += line.lineTotalFen ?? computeCartLineTotalFen(line);
        bucket.qty += line.qty;
      }
    }
  }
  return Array.from(map.values());
}

export function buildReceiptPayload(order, storeMeta) {
  return {
    schema: "shanhai-receipt-v1",
    store: storeMeta.name,
    branch: storeMeta.branch,
    orderNo: order.orderNo,
    tableId: order.tableId,
    diningMode: order.diningMode,
    guestCount: order.guestCount,
    status: order.status,
    statusLabel: STATUS_LABELS[order.status] || order.status,
    createdAt: order.createdAt,
    currency: "CNY",
    amountUnit: "fen",
    items: order.items.map((l) => ({
      itemId: l.itemId,
      name: l.name,
      specs: [...(l.specLabels || []), ...(l.addonLabels || []), ...(l.comboLabels || [])],
      qty: l.qty,
      unitFen: l.unitFen,
      lineTotalFen: l.lineTotalFen ?? computeCartLineTotalFen(l),
      guestTag: l.guestTag || "",
      note: l.note || "",
    })),
    totals: order.totals,
  };
}
