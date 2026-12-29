#!/usr/bin/env node
/**
 * Exhaustive quantitative & state-machine verification suite for b1_dining_ordering_shanhai.
 * Verifies integer-cent exactness, SKU/combo pricing & constraints, allergen propagation,
 * fee calculation, excluded-category coupon thresholds, mutual exclusion & stacking,
 * brute-force optimality of findBestCouponCombo, AA & by-guest split-bill conservation,
 * multi-table transfer/merge, idempotent checkout, and strict KDS transitions.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { MENU_DATA } from "../03_reference_solution/src/data.js";
import {
  formatFen,
  collectItemAllergens,
  findAllergenConflicts,
  validateOptionSelections,
  validateComboSelection,
  computeConfiguredUnitFen,
  computeBaseFees,
  evaluateCoupon,
  canCombineCoupons,
  computeOrderTotals,
  findBestCouponCombo,
  splitEqual,
  splitByGuest,
} from "../03_reference_solution/src/pricing.js";
import {
  createInitialState,
  addLineToTable,
  transferOrMergeTable,
  applyBestCoupons,
  submitOrder,
  transitionOrder,
  computeCategorySales,
  buildReceiptPayload,
} from "../03_reference_solution/src/store.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const results = [];
function check(id, desc, fn) {
  try {
    const detail = fn();
    results.push({ id, desc, pass: true, detail });
    console.log(`[PASS] ${id}: ${desc} -> ${detail}`);
  } catch (err) {
    results.push({ id, desc, pass: false, detail: String(err.message || err) });
    console.error(`[FAIL] ${id}: ${desc} -> ${err.message || err}`);
    process.exitCode = 1;
  }
}

const byId = (id) => MENU_DATA.items.find((i) => i.id === id);

function makeLine(itemId, qty = 1, specs = {}, addons = [], combo = {}, extra = {}) {
  const item = byId(itemId);
  const calc = computeConfiguredUnitFen(item, specs, addons, combo);
  return {
    itemId: item.id,
    name: item.name,
    category: item.category,
    artKey: item.art_key,
    unitFen: calc.unitFen,
    baseFen: calc.baseFen,
    packagingFeeFen: item.packaging_fee_fen || 0,
    qty,
    selectedSpecs: specs,
    selectedAddons: addons,
    comboSelections: combo,
    specLabels: calc.specLabels,
    addonLabels: calc.addonLabels,
    comboLabels: calc.comboLabels,
    allergens: collectItemAllergens(item, specs, addons, combo),
    note: extra.note || "",
    guestTag: extra.guestTag || "",
  };
}

check("Q1", "Integer-cent pricing & formatting (zero floating-point drift)", () => {
  const p = byId("SIG-01");
  const c = computeConfiguredUnitFen(p, { portion: ["lg"] }, ["egg", "bun"]);
  // 6800 + 3200 + 800 + 1000 = 11800
  assert.equal(c.unitFen, 11800);
  assert.ok(Number.isInteger(c.unitFen));
  assert.equal(formatFen(c.unitFen), "¥118.00");
  assert.equal(formatFen(305), "¥3.05");
  return `unitFen=${c.unitFen} (${formatFen(c.unitFen)}), formatted 305=${formatFen(305)}`;
});

check("Q3a", "SKU required/min/max option validation & addon allergen propagation", () => {
  const p = byId("SIG-01");
  assert.equal(validateOptionSelections(p, {}, []).valid, false);
  assert.equal(validateOptionSelections(p, { portion: ["reg"] }, ["egg", "tofu_knot", "bun"]).valid, true);
  const fish = byId("SIG-02");
  // addon maxSelect = 2
  const shrimp = byId("SEA-02");
  const al = collectItemAllergens(shrimp, { cook: ["butter_garlic"] });
  assert.ok(al.includes("dairy"), "butter_garlic must propagate dairy allergen");
  assert.deepEqual(findAllergenConflicts(al, ["dairy"]), ["dairy"]);
  assert.equal(validateOptionSelections(fish, { spice: ["std"] }, ["lotus", "rice_cake"]).valid, true);
  return `SIG-01 empty invalid=true, SEA-02 butter allergens=${al.join(",")}`;
});

check("Q3b", "Combo builder min/max validation & upgrade_delta_fen calculation", () => {
  const duo = byId("COMBO-01");
  assert.equal(validateComboSelection(duo, { main: ["c_chicken"], side: ["c_xlb"], drinks: ["c_plum"] }).valid, false);
  assert.equal(validateComboSelection(duo, { main: ["c_chicken"], side: ["c_clam"], drinks: ["c_oolong", "c_mango"] }).valid, true);
  const calc = computeConfiguredUnitFen(duo, {}, [], { main: ["c_chicken"], side: ["c_clam"], drinks: ["c_oolong", "c_mango"] });
  // 16800 + 1800 + 600 + 300 + 600 = 20100
  assert.equal(calc.unitFen, 20100);
  return `COMBO-01 upgraded=${calc.unitFen} (${formatFen(calc.unitFen)})`;
});

check("Q4", "Coupon excluded-category & non-fee threshold checks", () => {
  // Food = 20000 sig + 5200 drink = 25200 (>=24000 overall, but excluding drink only 20000 < 24000!)
  const cart = [
    makeLine("SIG-01", 2, { portion: ["lg"] }), // 10000 * 2 = 20000
    makeLine("DRK-03", 2), // 2600 * 2 = 5200
  ];
  const save45 = MENU_DATA.coupons.find((c) => c.id === "SAVE45");
  const ev45 = evaluateCoupon(save45, cart, { diningMode: "dine_in", guestCount: 10 }, MENU_DATA.store.rules);
  // Even with ¥60 tea fee, SAVE45 must NOT qualify!
  assert.equal(ev45.eligible, false);
  assert.equal(ev45.shortageFen, 4000);

  // Combo does not count toward DISC88 min_spend (10000) or discount base
  const comboOnly = [makeLine("COMBO-01", 1, {}, [], { main: ["c_pork"], side: ["c_xlb"], drinks: ["c_plum", "c_lemon"] })];
  const disc88 = MENU_DATA.coupons.find((c) => c.id === "DISC88");
  const ev88 = evaluateCoupon(disc88, comboOnly, { diningMode: "dine_in", guestCount: 2 }, MENU_DATA.store.rules);
  assert.equal(ev88.eligible, false);
  assert.equal(ev88.eligibleFoodFen, 0);
  return `SAVE45 shortage=${ev45.shortageFen}fen (tea fee ignored), DISC88 combo eligibleFoodFen=${ev88.eligibleFoodFen}`;
});

check("Q5", "Coupon mutual exclusion & delivery-fee waiver stacking rules", () => {
  const disc88 = MENU_DATA.coupons.find((c) => c.id === "DISC88");
  const new15 = MENU_DATA.coupons.find((c) => c.id === "NEW15");
  const save20 = MENU_DATA.coupons.find((c) => c.id === "SAVE20");
  const freeDel = MENU_DATA.coupons.find((c) => c.id === "FREEDEL");

  assert.equal(canCombineCoupons([disc88, new15]).ok, false);
  assert.equal(canCombineCoupons([save20, freeDel]).ok, true);

  // Delivery cart = 12000 (< 12800 free threshold) -> base delivery 800, SAVE20 + FREEDEL stackable!
  const cart120 = [makeLine("SIG-01", 1, { portion: ["reg"] }), makeLine("DRK-03", 2)]; // 6800 + 5200 = 12000
  const totals = computeOrderTotals(cart120, { diningMode: "delivery", guestCount: 1 }, MENU_DATA.coupons, ["SAVE20", "FREEDEL"], MENU_DATA.store.rules);
  assert.equal(totals.deliveryFeeBeforeCouponFen, 800);
  assert.equal(totals.foodDiscountFen, 2000);
  assert.equal(totals.deliveryDiscountFen, 800);
  assert.equal(totals.netDeliveryFeeFen, 0);

  // Delivery cart = 13600 (>= 12800 free threshold) -> FREEDEL must not double-discount!
  const cart136 = [makeLine("SIG-01", 2, { portion: ["reg"] })]; // 13600
  const base136 = computeBaseFees(cart136, { diningMode: "delivery", guestCount: 1 }, MENU_DATA.store.rules);
  assert.equal(base136.deliveryFreeByThreshold, true);
  assert.equal(base136.deliveryFeeBeforeCouponFen, 0);
  const evFree = evaluateCoupon(freeDel, cart136, { diningMode: "delivery", guestCount: 1 }, MENU_DATA.store.rules);
  assert.equal(evFree.eligible, false);
  return `under128: discount=${totals.totalDiscountFen}fen (SAVE20+FREEDEL); over128: FREEDEL eligible=${evFree.eligible}`;
});

check("Q6", "findBestCouponCombo beats/equals every valid subset across diverse carts", () => {
  const cases = [
    { mode: "dine_in", guests: 4, items: [makeLine("SIG-03", 1, { portion: ["whole"] }), makeLine("SEA-01", 1, { count: ["p6"], garlic: ["gold_garlic"] }), makeLine("DRK-01", 2, { temp: ["ice"], sweet: ["s50"] })] },
    { mode: "delivery", guests: 1, items: [makeLine("SIG-01", 1, { portion: ["reg"] }), makeLine("NOO-01", 1, { noodle_type: ["fine"] }), makeLine("DRK-04", 1, { sweet: ["s30"] })] },
    { mode: "takeout", guests: 2, items: [makeLine("SIG-02", 2, { spice: ["std"] }), makeLine("DRK-01", 1, { temp: ["room"], sweet: ["s0"] })] },
    { mode: "dine_in", guests: 2, items: [makeLine("DIM-01", 1, { count: ["p6"] }), makeLine("DIM-03", 1)] },
  ];
  const summary = [];
  for (const tc of cases) {
    const opts = { diningMode: tc.mode, guestCount: tc.guests, waiveTeaFee: false };
    const best = findBestCouponCombo(tc.items, opts, MENU_DATA.coupons, MENU_DATA.store.rules);
    const n = MENU_DATA.coupons.length;
    for (let mask = 0; mask < (1 << n); mask++) {
      const sub = [];
      for (let i = 0; i < n; i++) if (mask & (1 << i)) sub.push(MENU_DATA.coupons[i]);
      if (!canCombineCoupons(sub).ok) continue;
      const t = computeOrderTotals(tc.items, opts, MENU_DATA.coupons, sub.map((c) => c.id), MENU_DATA.store.rules);
      assert.ok(best.totals.payableFen <= t.payableFen, `best=${best.totals.payableFen} > sub=${t.payableFen}`);
    }
    summary.push(`${tc.mode}:${best.couponIds.join("+") || "none"}=${formatFen(best.totals.payableFen)}`);
  }
  return summary.join(" | ");
});

check("Q7", "AA equal split & by-guest split maintain exact 0-fen conservation", () => {
  for (const total of [10000, 10001, 1, 9999, 24567]) {
    for (const ppl of [1, 2, 3, 7, 11]) {
      const shares = splitEqual(total, ppl);
      const sum = shares.reduce((a, b) => a + b, 0);
      assert.equal(sum, total);
      assert.ok(Math.max(...shares) - Math.min(...shares) <= 1);
    }
  }
  const cart = [
    makeLine("SIG-01", 1, { portion: ["lg"] }, [], {}, { guestTag: "林先生" }),
    makeLine("SEA-01", 1, { count: ["p4"], garlic: ["gold_garlic"] }, [], {}, { guestTag: "陈女士" }),
    makeLine("DRK-01", 2, { temp: ["ice"], sweet: ["s50"] }), // untagged shared
  ];
  const opts = { diningMode: "dine_in", guestCount: 3, waiveTeaFee: false };
  const best = findBestCouponCombo(cart, opts, MENU_DATA.coupons, MENU_DATA.store.rules);
  const byG = splitByGuest(cart, best.totals, 3);
  const sumG = byG.reduce((a, r) => a + r.amountFen, 0);
  assert.equal(sumG, best.totals.payableFen);
  return `AA(10001/7)=[${splitEqual(10001, 7).join(",")}] | byGuest sum=${sumG}===payable=${best.totals.payableFen}`;
});

check("Q8a", "Multi-table isolation, SKU merge on table transfer/merge", () => {
  const st = createInitialState(MENU_DATA);
  const pork = makeLine("SIG-01", 1, { portion: ["reg"] });
  const tea = makeLine("DRK-01", 2, { temp: ["ice"], sweet: ["s100"] });
  addLineToTable(st, "T01", pork);
  addLineToTable(st, "T02", pork);
  addLineToTable(st, "T02", tea);
  assert.equal(st.tables.T01.items.length, 1);
  assert.equal(st.tables.T02.items.length, 2);
  const res = transferOrMergeTable(st, "T01", "T02");
  assert.equal(res.mode, "merge");
  assert.equal(res.mergedCount, 1);
  assert.equal(st.tables.T01.items.length, 0);
  assert.equal(st.tables.T02.items.find((l) => l.itemId === "SIG-01").qty, 2);
  const tr = transferOrMergeTable(st, "T02", "T05");
  assert.equal(tr.mode, "transfer");
  assert.equal(st.activeTableId, "T05");
  return `merge T01->T02 merged=${res.mergedCount}, transfer T02->T05 active=${st.activeTableId}`;
});

check("Q8b", "Idempotent checkout, strict KDS state machine & receipt/sales aggregation", () => {
  const st = createInitialState(MENU_DATA);
  addLineToTable(st, "T03", makeLine("SIG-01", 2, { portion: ["reg"] }));
  addLineToTable(st, "T03", makeLine("DRK-01", 1, { temp: ["ice"], sweet: ["s0"] }));
  applyBestCoupons(st, "T03", MENU_DATA);
  const tok = st.tables.T03.checkoutToken;
  const r1 = submitOrder(st, "T03", MENU_DATA, tok, "2026-12-29T01:20:00Z");
  const r2 = submitOrder(st, "T03", MENU_DATA, tok, "2026-12-29T01:20:01Z");
  assert.equal(r1.duplicate, false);
  assert.equal(r2.duplicate, true);
  assert.equal(st.orders.length, 1);
  const no = r1.order.orderNo;

  // Illegal jump submitted -> paid must throw
  assert.throws(() => transitionOrder(st, no, "paid"), /非法状态流转/);
  transitionOrder(st, no, "cooking");
  transitionOrder(st, no, "served");
  transitionOrder(st, no, "paid");
  assert.equal(st.orders[0].status, "paid");

  const sales = computeCategorySales(st.orders, MENU_DATA.categories);
  const sigRev = sales.find((s) => s.id === "signature").revenueFen;
  assert.equal(sigRev, 13600);
  const receipt = buildReceiptPayload(st.orders[0], MENU_DATA.store);
  assert.equal(receipt.schema, "shanhai-receipt-v1");
  return `orderNo=${no}, duplicateBlocked=true, sigRev=${sigRev}fen, receiptItems=${receipt.items.length}`;
});

const reportPath = path.join(rootDir, "verify", "pricing_test_report.json");
const passed = results.every((r) => r.pass);
fs.writeFileSync(
  reportPath,
  JSON.stringify({ passed, count: results.length, node_version: process.version, results }, null, 2) + "\n",
  "utf-8"
);
console.log(`Saved report to ${reportPath} (passed=${passed}, count=${results.length})`);
