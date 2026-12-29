/**
 * Interactive UI renderer & controller for 山海小馆 multi-table QR ordering.
 * Zero external dependencies; imports pure pricing & state modules.
 */

import { MENU_DATA } from "./data.js";
import { renderDishArt } from "../assets/dish_art.js";
import { ICONS } from "./icons.js";
import {
  formatFen,
  collectItemAllergens,
  findAllergenConflicts,
  validateOptionSelections,
  validateComboSelection,
  computeConfiguredUnitFen,
  computeCartLineTotalFen,
  evaluateCoupon,
  computeOrderTotals,
  computeNextThresholdHint,
  splitEqual,
  splitByGuest,
} from "./pricing.js";
import {
  createInitialState,
  getActiveCart,
  addLineToTable,
  updateLineQty,
  clearTableCart,
  transferOrMergeTable,
  applyBestCoupons,
  submitOrder,
  transitionOrder,
  computeCategorySales,
  buildReceiptPayload,
  ORDER_TRANSITIONS,
  STATUS_LABELS,
} from "./store.js";

const STORAGE_KEY = "shanhai_ordering_state_v1";
const ALLERGEN_LABEL = Object.fromEntries(MENU_DATA.allergens.map((a) => [a.id, a.label]));
const MODE_LABEL = { dine_in: "堂食", takeout: "自取", delivery: "外卖" };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.tables && parsed.tables.T01 && Array.isArray(parsed.orders)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt storage
  }
  return createInitialState(MENU_DATA);
}

let state = loadState();
let modalKind = null;
let toastTimer = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota fallback
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

function getTableMeta(tableId) {
  if (tableId === "TAKEOUT") return { label: "到店自取", zone: "取餐口", seats: 1 };
  if (tableId === "DELIVERY") return { label: "外卖配送", zone: "骑手通道", seats: 1 };
  return MENU_DATA.tables.find((t) => t.id === tableId) || { label: tableId, zone: "大厅", seats: 4 };
}

function getCartOpts(cart) {
  return { diningMode: cart.diningMode, guestCount: cart.guestCount, waiveTeaFee: cart.waiveTeaFee };
}

function renderCategories() {
  const desktop = document.getElementById("categoryList");
  const mobile = document.getElementById("mobileCats");
  const cats = MENU_DATA.categories;
  const html = cats.map((c) => {
    const count = MENU_DATA.items.filter((i) => i.category === c.id).length;
    const active = state.activeCategory === c.id ? "active" : "";
    return `<button type="button" role="tab" aria-selected="${active ? "true" : "false"}" class="cat-btn ${active}" data-cat="${c.id}">
      <span>${escapeHtml(c.name)}</span><span class="cat-count">${count}</span>
    </button>`;
  }).join("");
  desktop.innerHTML = html;
  mobile.innerHTML = html;
  const cur = cats.find((c) => c.id === state.activeCategory);
  document.getElementById("currentCategoryTitle").textContent = cur ? cur.name : "全部菜品";
}

function renderAllergenFilters() {
  const wrap = document.getElementById("allergenFilters");
  wrap.innerHTML = MENU_DATA.allergens.map((a) => {
    const checked = state.excludedAllergens.includes(a.id) ? "checked" : "";
    return `<label class="allergen-chk">
      <input type="checkbox" data-allergen="${a.id}" ${checked} />
      <span>避开${escapeHtml(a.label)}</span>
    </label>`;
  }).join("");
  document.getElementById("amodeWarn").classList.toggle("active", state.allergenMode === "warn");
  document.getElementById("amodeHide").classList.toggle("active", state.allergenMode === "hide");
}

function renderTagChips() {
  const wrap = document.getElementById("tagChips");
  const all = [{ id: "all", label: "全部" }, ...MENU_DATA.dietary_tags];
  wrap.innerHTML = all.map((t) =>
    `<button type="button" class="chip ${state.tagFilter === t.id ? "active" : ""}" data-tag="${t.id}">${escapeHtml(t.label)}</button>`
  ).join("");
}

function getFilteredItems() {
  const q = state.searchQuery.trim().toLowerCase();
  let list = MENU_DATA.items.filter((item) => {
    if (!q && item.category !== state.activeCategory) return false;
    if (q) {
      const hay = `${item.name} ${item.pinyin} ${item.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (state.tagFilter !== "all" && !(item.tags || []).includes(state.tagFilter)) return false;
    if (state.spiceFilter !== "all" && String(item.spice_level) !== state.spiceFilter) return false;
    if (state.hideSoldOut && item.sold_out) return false;
    if (state.allergenMode === "hide" && findAllergenConflicts(item.allergens, state.excludedAllergens).length > 0) {
      return false;
    }
    return true;
  });

  if (state.sortBy === "price_asc") list = [...list].sort((a, b) => a.price_fen - b.price_fen);
  else if (state.sortBy === "price_desc") list = [...list].sort((a, b) => b.price_fen - a.price_fen);
  return list;
}

function renderMenuGrid() {
  const grid = document.getElementById("menuGrid");
  const list = getFilteredItems();
  document.getElementById("resultCount").textContent = state.searchQuery.trim()
    ? `全菜单搜索命中 ${list.length} 项`
    : `共 ${list.length} 项`;

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">未找到符合当前筛选条件的菜品，可尝试清空关键词或调整过敏原过滤模式。</div>`;
    return;
  }

  grid.innerHTML = list.map((item) => {
    const conflicts = findAllergenConflicts(item.allergens, state.excludedAllergens);
    const hasOpts = (item.option_groups || []).length > 0;
    const isCombo = Boolean(item.combo_slots && item.combo_slots.length);
    const badges = [];
    if ((item.tags || []).includes("signature")) badges.push(`<span class="badge badge-sig">招牌</span>`);
    if ((item.tags || []).includes("vegetarian")) badges.push(`<span class="badge badge-veg">素食</span>`);
    if (item.spice_level >= 1) badges.push(`<span class="badge badge-spicy">${item.spice_level === 2 ? "香辣" : "微辣"}</span>`);
    if (conflicts.length) {
      badges.push(`<span class="badge badge-danger">${ICONS.warn} 含${conflicts.map((c) => ALLERGEN_LABEL[c] || c).join("/")}</span>`);
    } else if ((item.allergens || []).length) {
      badges.push(`<span class="badge badge-neutral">敏:${item.allergens.map((c) => ALLERGEN_LABEL[c] || c).slice(0, 2).join("/")}</span>`);
    }
    const ctaText = item.sold_out ? "已售罄" : isCombo ? "搭配套餐" : hasOpts ? "选规格" : "加入";
    return `<article class="dish-card ${conflicts.length ? "has-conflict" : ""} ${item.sold_out ? "sold-out" : ""}">
      <div class="dish-art-wrap">
        ${renderDishArt(item.art_key, item.name)}
        ${item.sold_out ? `<div class="sold-out-mask">已售罄</div>` : ""}
      </div>
      <div class="dish-info">
        <h3 class="dish-title">${escapeHtml(item.name)}</h3>
        <p class="dish-desc">${escapeHtml(item.description)}</p>
        <div class="badge-row">${badges.join("")}</div>
        <div class="dish-bottom">
          <div class="price">${formatFen(item.price_fen)}${(hasOpts || isCombo) ? "<small>起</small>" : ""}</div>
          <button type="button" class="btn ${item.sold_out ? "btn-outline" : "btn-primary"}" data-pick="${item.id}" ${item.sold_out ? "disabled" : ""}>${ctaText}</button>
        </div>
      </div>
    </article>`;
  }).join("");
}

function renderCart() {
  const cart = getActiveCart(state);
  const meta = getTableMeta(state.activeTableId);
  const opts = getCartOpts(cart);
  const totals = computeOrderTotals(cart.items, opts, MENU_DATA.coupons, cart.selectedCouponIds, MENU_DATA.store.rules);

  document.getElementById("activeTableBadge").textContent = state.activeTableId === "TAKEOUT" ? "自取" : state.activeTableId === "DELIVERY" ? "外卖" : state.activeTableId;
  document.getElementById("activeGuestBadge").textContent = `${cart.guestCount}人`;
  document.getElementById("orderCountBadge").textContent = String(state.orders.length);

  document.getElementById("cartTitle").textContent = `${meta.label} 购物车`;
  document.getElementById("cartSubMeta").textContent = `${MODE_LABEL[cart.diningMode]} · ${meta.zone} · ${meta.seats}座`;
  document.getElementById("guestCountVal").textContent = String(cart.guestCount);
  document.getElementById("chkWaiveTea").checked = cart.waiveTeaFee;
  document.getElementById("waiveTeaWrap").style.display = cart.diningMode === "dine_in" ? "flex" : "none";
  document.getElementById("orderNoteInput").value = cart.orderNote;

  document.querySelectorAll(".mode-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === cart.diningMode);
  });

  // Next threshold progress bar
  const hint = computeNextThresholdHint(cart.items, opts, MENU_DATA.coupons, MENU_DATA.store.rules);
  const hintBox = document.getElementById("thresholdHintBox");
  if (hint) {
    hintBox.hidden = false;
    hintBox.innerHTML = `再点 <strong>${formatFen(hint.shortageFen)}</strong> 符合条件菜品即可享「${escapeHtml(hint.couponName)}」
      <div class="progress-track"><div class="progress-fill" style="width:${hint.progressPct}%"></div></div>`;
  } else {
    hintBox.hidden = true;
  }

  // Cart allergen risk reminder
  const riskItems = cart.items.filter((l) => findAllergenConflicts(l.allergens, state.excludedAllergens).length > 0);
  const banner = document.getElementById("cartAllergenBanner");
  if (riskItems.length) {
    banner.hidden = false;
    banner.innerHTML = `<strong>过敏原二次提醒：</strong>购物车中 ${riskItems.map((r) => `「${escapeHtml(r.name)}」`).join("、")} 含您勾选避开的过敏原。`;
  } else {
    banner.hidden = true;
  }

  // Items
  const itemsEl = document.getElementById("cartItems");
  if (!cart.items.length) {
    itemsEl.innerHTML = `<div class="cart-empty">当前桌台还没有菜品，快从左侧菜单挑选招牌菜或超值套餐吧。</div>`;
  } else {
    itemsEl.innerHTML = cart.items.map((line) => {
      const specs = [...(line.specLabels || []), ...(line.addonLabels || []), ...(line.comboLabels || [])].join(" / ");
      const conflicts = findAllergenConflicts(line.allergens, state.excludedAllergens);
      return `<div class="cart-item">
        <div class="cart-item-top">
          <div>
            <div class="cart-item-name">${escapeHtml(line.name)}</div>
            ${specs ? `<div class="cart-item-meta">${escapeHtml(specs)}</div>` : ""}
            ${(line.guestTag || line.note) ? `<div class="cart-item-meta">${line.guestTag ? `[${escapeHtml(line.guestTag)}] ` : ""}${escapeHtml(line.note)}</div>` : ""}
            ${conflicts.length ? `<div class="badge badge-danger" style="margin-top:3px;">含${conflicts.map((c) => ALLERGEN_LABEL[c] || c).join("/")}</div>` : ""}
          </div>
          <span class="cart-item-price">${formatFen(computeCartLineTotalFen(line))}</span>
        </div>
        <div class="cart-item-bot">
          <span class="muted">单价 ${formatFen(line.unitFen)}</span>
          <div class="stepper">
            <button type="button" data-qty-id="${line.lineId}" data-delta="-1" aria-label="减少数量">−</button>
            <strong>${line.qty}</strong>
            <button type="button" data-qty-id="${line.lineId}" data-delta="1" aria-label="增加数量">+</button>
          </div>
        </div>
      </div>`;
    }).join("");
  }

  // Coupons
  const couponEl = document.getElementById("couponList");
  couponEl.innerHTML = MENU_DATA.coupons.map((c) => {
    const ev = evaluateCoupon(c, cart.items, opts, MENU_DATA.store.rules);
    const checked = cart.selectedCouponIds.includes(c.id);
    const saveFen = ev.foodDiscountFen + ev.deliveryDiscountFen;
    const tag = c.stackable ? "可跨组叠加" : "互斥专享";
    return `<label class="coupon-row ${checked ? "selected" : ""} ${!ev.eligible && !checked ? "ineligible" : ""}">
      <input type="checkbox" data-coupon-id="${c.id}" ${checked ? "checked" : ""} />
      <div>
        <strong>${escapeHtml(c.name)} <span class="badge badge-neutral">${tag}</span></strong>
        <span class="coupon-reason">${ev.eligible ? `立省 ${formatFen(saveFen)}` : escapeHtml(ev.reason)}</span>
      </div>
    </label>`;
  }).join("");

  const conflictBox = document.getElementById("couponConflictMsg");
  if (totals.stackError) {
    conflictBox.hidden = false;
    conflictBox.textContent = totals.stackError;
  } else if (totals.rejectedCoupons.length && cart.selectedCouponIds.length) {
    conflictBox.hidden = false;
    conflictBox.textContent = totals.rejectedCoupons.map((r) => `${r.name || r.id}: ${r.reason}`).join("；");
  } else {
    conflictBox.hidden = true;
  }

  // Fee breakdown
  const feeRows = [
    ["菜品小计", formatFen(totals.foodSubtotalFen), ""],
    ["堂食茶位费", formatFen(totals.teaFeeFen), ""],
    ["外带包装费", formatFen(totals.packagingFeeFen), ""],
    ["配送费", totals.deliveryFreeByThreshold ? "¥0.00 (满128免)" : formatFen(totals.deliveryFeeBeforeCouponFen), ""],
    ["优惠抵扣", totals.totalDiscountFen > 0 ? `-${formatFen(totals.totalDiscountFen)}` : "¥0.00", totals.totalDiscountFen > 0 ? "discount" : ""],
  ];
  document.getElementById("feeSummary").innerHTML = feeRows.map(([k, v, cls]) => `<dt>${k}</dt><dd class="${cls}">${v}</dd>`).join("");
  document.getElementById("payableAmount").textContent = formatFen(totals.payableFen);
  document.getElementById("mobileCartCount").textContent = String(totals.itemCount);
  document.getElementById("mobilePayable").textContent = formatFen(totals.payableFen);
  document.getElementById("btnSubmitOrder").disabled = cart.items.length === 0;
}

function openModal(title, bodyHtml, footHtml, kind) {
  modalKind = kind;
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = bodyHtml;
  document.getElementById("modalFoot").innerHTML = footHtml;
  document.getElementById("backdrop").hidden = false;
  document.getElementById("modal").hidden = false;
  const firstBtn = document.querySelector("#modal button, #modal input, #modal select");
  if (firstBtn) firstBtn.focus();
}

function closeModal() {
  modalKind = null;
  document.getElementById("backdrop").hidden = true;
  document.getElementById("modal").hidden = true;
  document.getElementById("cartPanel").classList.remove("drawer-open");
}

function openItemModal(item) {
  const isCombo = Boolean(item.combo_slots && item.combo_slots.length);
  const selectedSpecs = {};
  let selectedAddons = [];
  const comboSelections = {};

  if (!isCombo) {
    for (const g of item.option_groups || []) {
      if (g.type !== "addon") {
        const def = (g.options || []).find((o) => o.default);
        selectedSpecs[g.id] = def ? [def.id] : [];
      }
    }
  } else {
    for (const slot of item.combo_slots) comboSelections[slot.id] = [];
  }

  let qty = 1;
  let guestTag = "";
  let note = "";

  const draw = () => {
    const calc = computeConfiguredUnitFen(item, selectedSpecs, selectedAddons, comboSelections);
    const val = isCombo
      ? validateComboSelection(item, comboSelections)
      : validateOptionSelections(item, selectedSpecs, selectedAddons);
    const missingSet = new Set((isCombo ? val.missingSlots : val.missingGroups).map((x) => x.id));
    const allAllergens = collectItemAllergens(item, selectedSpecs, selectedAddons, comboSelections);
    const conflicts = findAllergenConflicts(allAllergens, state.excludedAllergens);

    let body = `<p class="muted" style="margin-top:0;">${escapeHtml(item.description)}</p>`;
    if (conflicts.length) {
      body += `<div class="warn-banner" style="margin-bottom:10px;">所选配置含避忌过敏原：${conflicts.map((c) => ALLERGEN_LABEL[c] || c).join("、")}</div>`;
    }

    if (isCombo) {
      body += item.combo_slots.map((slot) => {
        const picked = comboSelections[slot.id] || [];
        const isMiss = missingSet.has(slot.id);
        return `<div class="opt-group ${isMiss ? "missing" : ""}">
          <div class="opt-group-head">
            <h3>${escapeHtml(slot.name)}</h3>
            <span class="${isMiss ? "badge badge-danger" : "badge badge-veg"}">已选 ${picked.length}/${slot.maxSelect}</span>
          </div>
          <div class="opt-grid">
            ${slot.choices.map((ch) => {
              const sel = picked.includes(ch.id);
              return `<button type="button" class="opt-tile ${sel ? "selected" : ""}" data-slot="${slot.id}" data-choice="${ch.id}">
                <span>${escapeHtml(ch.label)}</span>
                <span class="opt-delta">${ch.upgrade_delta_fen ? `+${formatFen(ch.upgrade_delta_fen)}` : "含"}</span>
              </button>`;
            }).join("")}
          </div>
        </div>`;
      }).join("");
    } else {
      body += (item.option_groups || []).map((g) => {
        const picked = g.type === "addon" ? selectedAddons : selectedSpecs[g.id] || [];
        const isMiss = missingSet.has(g.id);
        return `<div class="opt-group ${isMiss ? "missing" : ""}">
          <div class="opt-group-head">
            <h3>${escapeHtml(g.name)} <small class="muted">(${g.required ? "必选" : "可选"}，${g.minSelect ?? 0}-${g.maxSelect}项)</small></h3>
            <span class="${isMiss ? "badge badge-danger" : "badge badge-neutral"}">已选 ${picked.length}/${g.maxSelect}</span>
          </div>
          <div class="opt-grid">
            ${g.options.map((opt) => {
              const sel = picked.includes(opt.id);
              return `<button type="button" class="opt-tile ${sel ? "selected" : ""}" data-group="${g.id}" data-gtype="${g.type}" data-opt="${opt.id}" data-max="${g.maxSelect}">
                <span>${escapeHtml(opt.label)}</span>
                <span class="opt-delta">${opt.price_delta_fen ? `+${formatFen(opt.price_delta_fen)}` : "¥0"}</span>
              </button>`;
            }).join("")}
          </div>
        </div>`;
      }).join("");
    }

    body += `<div class="form-grid-2">
      <label>归属食客标签（用于分人结算）<input type="text" id="dlgGuestTag" value="${escapeHtml(guestTag)}" placeholder="例如：林先生 / 小周" maxlength="16" /></label>
      <label>单品备注<input type="text" id="dlgNote" value="${escapeHtml(note)}" placeholder="例如：免葱姜、酱料分装" maxlength="40" /></label>
    </div>`;

    const foot = `
      <div style="display:flex;align-items:center;gap:12px;">
        <div class="stepper">
          <button type="button" id="dlgQtyDec">−</button><strong>${qty}</strong><button type="button" id="dlgQtyInc">+</button>
        </div>
        <strong class="price">${formatFen(calc.unitFen * qty)}</strong>
      </div>
      <button type="button" id="dlgConfirmAdd" class="btn btn-primary" ${val.valid ? "" : "disabled"}>
        ${val.valid ? "加入购物车" : "请先完成必选规格/槽位"}
      </button>`;

    openModal(isCombo ? `搭配套餐：${item.name}` : `定制规格：${item.name}`, body, foot, "item");

    document.getElementById("dlgGuestTag").addEventListener("input", (e) => { guestTag = e.target.value; });
    document.getElementById("dlgNote").addEventListener("input", (e) => { note = e.target.value; });
    document.getElementById("dlgQtyDec").addEventListener("click", () => { qty = Math.max(1, qty - 1); draw(); });
    document.getElementById("dlgQtyInc").addEventListener("click", () => { qty += 1; draw(); });

    document.querySelectorAll("#modalBody [data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gid = btn.dataset.group;
        const gtype = btn.dataset.gtype;
        const oid = btn.dataset.opt;
        const max = Number(btn.dataset.max);
        if (gtype === "addon") {
          if (selectedAddons.includes(oid)) selectedAddons = selectedAddons.filter((x) => x !== oid);
          else if (selectedAddons.length < max) selectedAddons = [...selectedAddons, oid];
          else showToast(`最多只能选 ${max} 项加料`);
        } else {
          if (max === 1) selectedSpecs[gid] = [oid];
          else {
            const cur = selectedSpecs[gid] || [];
            if (cur.includes(oid)) selectedSpecs[gid] = cur.filter((x) => x !== oid);
            else if (cur.length < max) selectedSpecs[gid] = [...cur, oid];
          }
        }
        draw();
      });
    });

    document.querySelectorAll("#modalBody [data-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.slot;
        const cid = btn.dataset.choice;
        const slot = item.combo_slots.find((s) => s.id === sid);
        const cur = comboSelections[sid] || [];
        if (cur.includes(cid)) {
          comboSelections[sid] = cur.filter((x) => x !== cid);
        } else if (slot.maxSelect === 1) {
          comboSelections[sid] = [cid];
        } else if (cur.length < slot.maxSelect) {
          comboSelections[sid] = [...cur, cid];
        } else {
          showToast(`该槽位最多选 ${slot.maxSelect} 项`);
        }
        draw();
      });
    });

    document.getElementById("dlgConfirmAdd").addEventListener("click", () => {
      addLineToTable(state, state.activeTableId, {
        itemId: item.id,
        name: item.name,
        category: item.category,
        artKey: item.art_key,
        unitFen: calc.unitFen,
        baseFen: calc.baseFen,
        packagingFeeFen: item.packaging_fee_fen || 0,
        qty,
        selectedSpecs,
        selectedAddons,
        comboSelections,
        specLabels: calc.specLabels,
        addonLabels: calc.addonLabels,
        comboLabels: calc.comboLabels,
        allergens: allAllergens,
        note,
        guestTag,
      });
      saveState();
      closeModal();
      renderCart();
      showToast(`已将「${item.name}」×${qty} 加入 ${getTableMeta(state.activeTableId).label}`);
    });
  };

  draw();
}

function openTableSwitcher() {
  const allIds = [...MENU_DATA.tables.map((t) => t.id), "TAKEOUT", "DELIVERY"];
  const body = `<div class="table-grid">${allIds.map((id) => {
    const meta = getTableMeta(id);
    const c = state.tables[id];
    const cnt = c.items.reduce((a, l) => a + l.qty, 0);
    const active = id === state.activeTableId ? "active" : "";
    return `<button type="button" class="table-card ${active} ${cnt ? "occupied" : ""}" data-switch-table="${id}">
      <strong>${escapeHtml(meta.label)}</strong>
      <span>${escapeHtml(meta.zone)} · ${meta.seats}座</span>
      <span style="margin-top:4px;color:${cnt ? "var(--brand-accent)" : "var(--text-muted)"};font-weight:700;">${cnt ? `待下单 ${cnt} 件` : "空闲"}</span>
    </button>`;
  }).join("")}</div>`;
  openModal("切换桌台 / 外带模式", body, `<span class="muted">各桌台购物车独立保存不串单</span><button type="button" class="btn btn-outline" id="dlgClose">完成</button>`, "table");
  document.getElementById("dlgClose").addEventListener("click", closeModal);
  document.querySelectorAll("[data-switch-table]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTableId = btn.dataset.switchTable;
      saveState();
      renderCart();
      closeModal();
      showToast(`已切换至 ${getTableMeta(state.activeTableId).label}`);
    });
  });
}

function openTransferModal() {
  const fromId = state.activeTableId;
  const fromCart = state.tables[fromId];
  if (!fromCart.items.length) {
    showToast("当前桌台购物车为空，无法转台或合台");
    return;
  }
  const options = Object.keys(state.tables).filter((id) => id !== fromId).map((id) => {
    const m = getTableMeta(id);
    const cnt = state.tables[id].items.reduce((a, l) => a + l.qty, 0);
    return `<option value="${id}">${escapeHtml(m.label)}（${cnt ? `已有 ${cnt} 件 → 自动合台` : "空闲 → 转台"}）</option>`;
  }).join("");
  const body = `<p>将 <strong>${escapeHtml(getTableMeta(fromId).label)}</strong> 的 ${fromCart.items.length} 行菜品迁移至：</p>
    <select id="selTargetTable" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border-strong);">${options}</select>
    <p class="muted" style="margin-top:8px;">若目标桌台已有菜品，将按 SKU 唯一签名自动合并相同条目数量。</p>`;
  openModal("转台 / 合台操作", body, `<button type="button" class="btn btn-outline" id="dlgCancel">取消</button><button type="button" class="btn btn-primary" id="dlgDoTransfer">确认执行</button>`, "transfer");
  document.getElementById("dlgCancel").addEventListener("click", closeModal);
  document.getElementById("dlgDoTransfer").addEventListener("click", () => {
    const toId = document.getElementById("selTargetTable").value;
    const res = transferOrMergeTable(state, fromId, toId);
    saveState();
    renderCart();
    closeModal();
    showToast(`${res.mode === "merge" ? "已合台" : "已转台"}：${fromId} → ${toId}（合并 ${res.mergedCount} 项）`);
  });
}

function openSplitModal() {
  const cart = getActiveCart(state);
  const totals = computeOrderTotals(cart.items, getCartOpts(cart), MENU_DATA.coupons, cart.selectedCouponIds, MENU_DATA.store.rules);
  if (!totals.payableFen) {
    showToast("当前应付金额为 0，请先添加菜品");
    return;
  }
  let mode = "aa";
  let people = cart.guestCount;

  const draw = () => {
    const shares = mode === "aa"
      ? splitEqual(totals.payableFen, people).map((fen, i) => ({ name: `食客 ${i + 1}`, detail: "均摊（含尾差凑分）", amountFen: fen }))
      : splitByGuest(cart.items, totals, people).map((r) => ({
          name: r.name,
          detail: `直点${formatFen(r.directFoodFen)} + 公摊${formatFen(r.sharedFoodFen)} + 费用${formatFen(r.feeFen)} - 优惠${formatFen(r.discountFen)}`,
          amountFen: r.amountFen,
        }));
    const sumFen = shares.reduce((a, s) => a + s.amountFen, 0);
    const body = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div class="chip-group">
          <button type="button" class="chip ${mode === "aa" ? "active" : ""}" id="spAA">AA 均摊</button>
          <button type="button" class="chip ${mode === "guest" ? "active" : ""}" id="spGuest">按食客标签分摊</button>
        </div>
        <div class="stepper">
          <button type="button" id="spDec">−</button><strong>${people} 人</strong><button type="button" id="spInc">+</button>
        </div>
      </div>
      <div class="split-list">
        ${shares.map((s) => `<div class="split-row"><div><strong>${escapeHtml(s.name)}</strong><div class="muted">${escapeHtml(s.detail)}</div></div><strong class="price">${formatFen(s.amountFen)}</strong></div>`).join("")}
      </div>
      <div class="split-sum-bar">对账校验：∑各人应付 ${formatFen(sumFen)} === 实付 ${formatFen(totals.payableFen)}（误差 ${sumFen - totals.payableFen} 分）</div>`;
    openModal("AA 均摊 / 按食客分账", body, `<span class="muted">最大余数法保证 0 分误差守恒</span><button type="button" class="btn btn-primary" id="spDone">完成</button>`, "split");
    document.getElementById("spAA").addEventListener("click", () => { mode = "aa"; draw(); });
    document.getElementById("spGuest").addEventListener("click", () => { mode = "guest"; draw(); });
    document.getElementById("spDec").addEventListener("click", () => { people = Math.max(1, people - 1); draw(); });
    document.getElementById("spInc").addEventListener("click", () => { people = Math.min(20, people + 1); draw(); });
    document.getElementById("spDone").addEventListener("click", closeModal);
  };
  draw();
}

function renderSalesChartSvg(orders) {
  const rows = computeCategorySales(orders, MENU_DATA.categories);
  const maxVal = Math.max(100, ...rows.map((r) => r.revenueFen));
  const w = 560;
  const h = 132;
  const barW = 54;
  const gap = 32;
  const startX = 28;
  const baseY = 102;
  const bars = rows.map((r, i) => {
    const bh = Math.round((r.revenueFen / maxVal) * 72);
    const x = startX + i * (barW + gap);
    const y = baseY - bh;
    return `<rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="5" fill="${bh > 0 ? "#B8472A" : "#E4DAC9"}"/>
      <text x="${x + barW / 2}" y="${baseY + 18}" text-anchor="middle" font-size="11" fill="#54605B">${escapeHtml(r.name)}</text>
      <text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" font-size="10" fill="#1F2623" font-family="monospace">${r.revenueFen ? `¥${Math.round(r.revenueFen / 100)}` : "0"}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="品类销售额迷你柱状图">
    <line x1="16" y1="${baseY}" x2="${w - 16}" y2="${baseY}" stroke="#C8B9A1" stroke-width="1"/>
    ${bars}
  </svg>`;
}

function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function openOrdersModal() {
  const flow = ["submitted", "cooking", "served", "paid"];
  const chart = `<div class="sales-chart-box"><h3>品类销售额概览（已下单有效单）</h3>${renderSalesChartSvg(state.orders)}</div>`;
  const cards = state.orders.length
    ? state.orders.map((o) => {
        const idx = flow.indexOf(o.status);
        const timeline = o.status === "cancelled"
          ? `<span class="status-step cancelled">已撤单</span>`
          : flow.map((st, i) => `<span class="status-step ${i < idx ? "done" : i === idx ? "current" : ""}">${STATUS_LABELS[st]}</span>`).join("");
        const nexts = ORDER_TRANSITIONS[o.status] || [];
        return `<div class="order-card">
          <div class="order-head">
            <div><strong>${escapeHtml(o.orderNo)}</strong> · ${escapeHtml(getTableMeta(o.tableId).label)} (${MODE_LABEL[o.diningMode]})</div>
            <strong class="price">${formatFen(o.totals.payableFen)}</strong>
          </div>
          <div class="status-timeline">${timeline}</div>
          <table class="receipt-table">
            <thead><tr><th>菜品/规格</th><th class="num">数量</th><th class="num">小计</th></tr></thead>
            <tbody>${o.items.map((l) => {
              const sp = [...(l.specLabels || []), ...(l.addonLabels || []), ...(l.comboLabels || [])].join("/");
              return `<tr><td>${escapeHtml(l.name)}${sp ? `<br><small class="muted">${escapeHtml(sp)}</small>` : ""}</td><td class="num">×${l.qty}</td><td class="num">${formatFen(l.lineTotalFen)}</td></tr>`;
            }).join("")}</tbody>
          </table>
          ${o.orderNote ? `<p class="muted" style="margin:6px 0 0;">备注：${escapeHtml(o.orderNote)}</p>` : ""}
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;" class="no-print">
            ${nexts.map((ns) => `<button type="button" class="btn ${ns === "cancelled" ? "btn-outline" : "btn-primary"}" data-trans-no="${o.orderNo}" data-trans-to="${ns}">推进至「${STATUS_LABELS[ns]}」</button>`).join("")}
            <button type="button" class="btn btn-outline" data-export-no="${o.orderNo}">导出 JSON 收据</button>
          </div>
        </div>`;
      }).join("")
    : `<div class="empty-state">暂无已下单记录，提交订单后可在此推进后厨制作状态与打印小票。</div>`;

  openModal("后厨出票（KDS）与订单管理", chart + cards,
    `<button type="button" class="btn btn-outline no-print" id="btnPrintKds">打印后厨小票</button><button type="button" class="btn btn-primary no-print" id="dlgOrdersClose">关闭</button>`,
    "orders");
  document.getElementById("btnPrintKds").addEventListener("click", () => window.print());
  document.getElementById("dlgOrdersClose").addEventListener("click", closeModal);
  document.querySelectorAll("[data-trans-no]").forEach((btn) => {
    btn.addEventListener("click", () => {
      transitionOrder(state, btn.dataset.transNo, btn.dataset.transTo);
      saveState();
      renderCart();
      openOrdersModal();
    });
  });
  document.querySelectorAll("[data-export-no]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ord = state.orders.find((x) => x.orderNo === btn.dataset.exportNo);
      if (ord) downloadJson(`${ord.orderNo}.receipt.json`, buildReceiptPayload(ord, MENU_DATA.store));
    });
  });
}

function bindEvents() {
  document.getElementById("searchIcon").innerHTML = ICONS.search;

  const onCatClick = (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.activeCategory = btn.dataset.cat;
    state.searchQuery = "";
    document.getElementById("searchInput").value = "";
    renderCategories();
    renderMenuGrid();
    saveState();
  };
  document.getElementById("categoryList").addEventListener("click", onCatClick);
  document.getElementById("mobileCats").addEventListener("click", onCatClick);

  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderMenuGrid();
  });

  document.getElementById("tagChips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tag]");
    if (!btn) return;
    state.tagFilter = btn.dataset.tag;
    renderTagChips();
    renderMenuGrid();
    saveState();
  });

  document.getElementById("spiceFilter").addEventListener("change", (e) => {
    state.spiceFilter = e.target.value;
    renderMenuGrid();
  });
  document.getElementById("sortSelect").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderMenuGrid();
  });
  document.getElementById("chkHideSoldOut").addEventListener("change", (e) => {
    state.hideSoldOut = e.target.checked;
    renderMenuGrid();
  });

  document.getElementById("allergenFilters").addEventListener("change", (e) => {
    const id = e.target.dataset.allergen;
    if (!id) return;
    if (e.target.checked && !state.excludedAllergens.includes(id)) state.excludedAllergens.push(id);
    if (!e.target.checked) state.excludedAllergens = state.excludedAllergens.filter((x) => x !== id);
    renderMenuGrid();
    renderCart();
    saveState();
  });
  document.getElementById("btnClearAllergens").addEventListener("click", () => {
    state.excludedAllergens = [];
    renderAllergenFilters();
    renderMenuGrid();
    renderCart();
    saveState();
  });
  document.getElementById("amodeWarn").addEventListener("click", () => {
    state.allergenMode = "warn";
    renderAllergenFilters();
    renderMenuGrid();
    saveState();
  });
  document.getElementById("amodeHide").addEventListener("click", () => {
    state.allergenMode = "hide";
    renderAllergenFilters();
    renderMenuGrid();
    saveState();
  });

  document.getElementById("menuGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick]");
    if (!btn) return;
    const item = MENU_DATA.items.find((i) => i.id === btn.dataset.pick);
    if (!item || item.sold_out) return;
    const hasOpts = (item.option_groups || []).length > 0;
    const isCombo = Boolean(item.combo_slots && item.combo_slots.length);
    if (hasOpts || isCombo) {
      openItemModal(item);
    } else {
      addLineToTable(state, state.activeTableId, {
        itemId: item.id,
        name: item.name,
        category: item.category,
        artKey: item.art_key,
        unitFen: item.price_fen,
        baseFen: item.price_fen,
        packagingFeeFen: item.packaging_fee_fen || 0,
        qty: 1,
        allergens: item.allergens || [],
      });
      saveState();
      renderCart();
      showToast(`已添加「${item.name}」`);
    }
  });

  document.querySelectorAll(".mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      getActiveCart(state).diningMode = btn.dataset.mode;
      saveState();
      renderCart();
    });
  });

  document.getElementById("btnGuestDec").addEventListener("click", () => {
    const c = getActiveCart(state);
    c.guestCount = Math.max(1, c.guestCount - 1);
    saveState();
    renderCart();
  });
  document.getElementById("btnGuestInc").addEventListener("click", () => {
    const c = getActiveCart(state);
    c.guestCount = Math.min(20, c.guestCount + 1);
    saveState();
    renderCart();
  });
  document.getElementById("chkWaiveTea").addEventListener("change", (e) => {
    getActiveCart(state).waiveTeaFee = e.target.checked;
    saveState();
    renderCart();
  });

  document.getElementById("cartItems").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty-id]");
    if (!btn) return;
    updateLineQty(state, state.activeTableId, btn.dataset.qtyId, Number(btn.dataset.delta));
    saveState();
    renderCart();
  });

  document.getElementById("couponList").addEventListener("change", (e) => {
    const cid = e.target.dataset.couponId;
    if (!cid) return;
    const cart = getActiveCart(state);
    if (e.target.checked && !cart.selectedCouponIds.includes(cid)) cart.selectedCouponIds.push(cid);
    if (!e.target.checked) cart.selectedCouponIds = cart.selectedCouponIds.filter((x) => x !== cid);
    saveState();
    renderCart();
  });

  document.getElementById("btnBestCoupon").addEventListener("click", () => {
    const best = applyBestCoupons(state, state.activeTableId, MENU_DATA);
    saveState();
    renderCart();
    if (best.couponIds.length) showToast(`已应用最优组合：${best.couponIds.join(" + ")}，共省 ${formatFen(best.totals.totalDiscountFen)}`);
    else showToast("当前暂未达到任何可用优惠券门槛");
  });

  document.getElementById("orderNoteInput").addEventListener("input", (e) => {
    getActiveCart(state).orderNote = e.target.value;
    saveState();
  });

  document.getElementById("btnClearCart").addEventListener("click", () => {
    clearTableCart(state, state.activeTableId);
    saveState();
    renderCart();
    showToast("已清空当前桌台购物车");
  });

  document.getElementById("btnSubmitOrder").addEventListener("click", () => {
    try {
      const res = submitOrder(state, state.activeTableId, MENU_DATA);
      saveState();
      renderCart();
      showToast(res.duplicate ? `检测到重复提交，已定位原单 ${res.order.orderNo}` : `下单成功！单号 ${res.order.orderNo}`);
      openOrdersModal();
    } catch (err) {
      showToast(String(err.message || err));
    }
  });

  document.getElementById("btnTableSwitcher").addEventListener("click", openTableSwitcher);
  document.getElementById("btnTransfer").addEventListener("click", openTransferModal);
  document.getElementById("btnSplitBill").addEventListener("click", openSplitModal);
  document.getElementById("btnOrders").addEventListener("click", openOrdersModal);
  document.getElementById("btnModalClose").addEventListener("click", closeModal);
  document.getElementById("backdrop").addEventListener("click", closeModal);

  document.getElementById("btnOpenDrawer").addEventListener("click", () => {
    document.getElementById("cartPanel").classList.add("drawer-open");
    document.getElementById("backdrop").hidden = false;
  });
  document.getElementById("btnCloseDrawer").addEventListener("click", closeModal);

  // Global keyboard shortcuts: / (search), Esc (close), Alt+C (focus cart)
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (e.key === "Escape") {
      closeModal();
    } else if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
      e.preventDefault();
      document.getElementById("searchInput").focus();
    } else if (e.altKey && (e.key === "c" || e.key === "C")) {
      e.preventDefault();
      document.getElementById("cartPanel").focus();
      if (window.innerWidth <= 768) {
        document.getElementById("cartPanel").classList.add("drawer-open");
        document.getElementById("backdrop").hidden = false;
      }
    }
  });
}

function init() {
  renderCategories();
  renderAllergenFilters();
  renderTagChips();
  renderMenuGrid();
  renderCart();
  bindEvents();
}

init();
