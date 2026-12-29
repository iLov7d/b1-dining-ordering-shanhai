/**
 * Pure, DOM-free integer-cent (分, fen) pricing, validation, allergen, coupon,
 * optimal coupon selection, and split-bill conservation engine for 山海小馆.
 *
 * Every monetary value is strictly a non-negative integer in fen (1 CNY = 100 fen).
 */

export function assertFen(value, name = "amount") {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a non-negative integer in fen, got ${value}`);
  }
  return value;
}

export function formatFen(fen) {
  const safe = Number.isInteger(fen) ? fen : Math.round(Number(fen) || 0);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const yuan = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, "0");
  return `${sign}¥${yuan}.${rem}`;
}

export function collectItemAllergens(item, selectedSpecs = {}, selectedAddons = [], comboSelections = {}) {
  const set = new Set(item.allergens || []);
  for (const g of item.option_groups || []) {
    const picked = g.type === "addon" ? selectedAddons : selectedSpecs[g.id] || [];
    const ids = Array.isArray(picked) ? picked : [picked].filter(Boolean);
    for (const opt of g.options || []) {
      if (ids.includes(opt.id) && Array.isArray(opt.allergens)) {
        opt.allergens.forEach((a) => set.add(a));
      }
    }
  }
  if (item.combo_slots) {
    for (const slot of item.combo_slots) {
      const ids = comboSelections[slot.id] || [];
      for (const ch of slot.choices || []) {
        if (ids.includes(ch.id) && Array.isArray(ch.allergens)) {
          ch.allergens.forEach((a) => set.add(a));
        }
      }
    }
  }
  return Array.from(set).sort();
}

export function findAllergenConflicts(allergens, excludedAllergens = []) {
  if (!excludedAllergens.length) return [];
  const ex = new Set(excludedAllergens);
  return (allergens || []).filter((a) => ex.has(a));
}

export function validateOptionSelections(item, selectedSpecs = {}, selectedAddons = []) {
  const missingGroups = [];
  const overLimitGroups = [];
  const addonSet = new Set(selectedAddons);

  for (const g of item.option_groups || []) {
    const minReq = g.required ? Math.max(1, g.minSelect ?? 1) : g.minSelect ?? 0;
    const maxAllowed = g.maxSelect ?? 1;
    let count = 0;
    if (g.type === "addon") {
      const validIds = new Set((g.options || []).map((o) => o.id));
      count = Array.from(addonSet).filter((id) => validIds.has(id)).length;
    } else {
      const raw = selectedSpecs[g.id];
      const arr = Array.isArray(raw) ? raw : raw ? [raw] : [];
      const validIds = new Set((g.options || []).map((o) => o.id));
      count = arr.filter((id) => validIds.has(id)).length;
    }
    if (count < minReq) missingGroups.push({ id: g.id, name: g.name, min: minReq, count });
    if (count > maxAllowed) overLimitGroups.push({ id: g.id, name: g.name, max: maxAllowed, count });
  }

  return {
    valid: missingGroups.length === 0 && overLimitGroups.length === 0,
    missingGroups,
    overLimitGroups,
  };
}

export function validateComboSelection(item, comboSelections = {}) {
  const missingSlots = [];
  const overLimitSlots = [];

  for (const slot of item.combo_slots || []) {
    const validIds = new Set((slot.choices || []).map((c) => c.id));
    const arr = (comboSelections[slot.id] || []).filter((id) => validIds.has(id));
    const minReq = slot.minSelect ?? 1;
    const maxAllowed = slot.maxSelect ?? minReq;
    if (arr.length < minReq) {
      missingSlots.push({ id: slot.id, name: slot.name, min: minReq, count: arr.length });
    }
    if (arr.length > maxAllowed) {
      overLimitSlots.push({ id: slot.id, name: slot.name, max: maxAllowed, count: arr.length });
    }
  }

  return {
    valid: missingSlots.length === 0 && overLimitSlots.length === 0,
    missingSlots,
    overLimitSlots,
  };
}

export function computeConfiguredUnitFen(item, selectedSpecs = {}, selectedAddons = [], comboSelections = {}) {
  let unit = assertFen(item.price_fen, "item.price_fen");
  let specDelta = 0;
  let addonDelta = 0;
  let comboDelta = 0;
  const specLabels = [];
  const addonLabels = [];
  const comboLabels = [];
  const addonSet = new Set(selectedAddons);

  for (const g of item.option_groups || []) {
    if (g.type === "addon") {
      for (const opt of g.options || []) {
        if (addonSet.has(opt.id)) {
          addonDelta += assertFen(opt.price_delta_fen || 0, `addon.${opt.id}`);
          addonLabels.push(opt.label);
        }
      }
    } else {
      const raw = selectedSpecs[g.id];
      const arr = Array.isArray(raw) ? raw : raw ? [raw] : [];
      for (const opt of g.options || []) {
        if (arr.includes(opt.id)) {
          specDelta += assertFen(opt.price_delta_fen || 0, `spec.${opt.id}`);
          specLabels.push(opt.label);
        }
      }
    }
  }

  for (const slot of item.combo_slots || []) {
    const picked = comboSelections[slot.id] || [];
    for (const cid of picked) {
      const ch = (slot.choices || []).find((c) => c.id === cid);
      if (ch) {
        comboDelta += assertFen(ch.upgrade_delta_fen || 0, `combo.${ch.id}`);
        comboLabels.push(ch.label);
      }
    }
  }

  unit += specDelta + addonDelta + comboDelta;
  return {
    unitFen: unit,
    baseFen: item.price_fen,
    specDeltaFen: specDelta,
    addonDeltaFen: addonDelta,
    comboDeltaFen: comboDelta,
    specLabels,
    addonLabels,
    comboLabels,
  };
}

export function buildSkuSignature(entry) {
  const specs = Object.keys(entry.selectedSpecs || {})
    .sort()
    .map((k) => `${k}:${[...(Array.isArray(entry.selectedSpecs[k]) ? entry.selectedSpecs[k] : [entry.selectedSpecs[k]])].sort().join(",")}`)
    .join(";");
  const addons = [...(entry.selectedAddons || [])].sort().join(",");
  const combo = Object.keys(entry.comboSelections || {})
    .sort()
    .map((k) => `${k}:${[...(entry.comboSelections[k] || [])].sort().join(",")}`)
    .join(";");
  const note = (entry.note || "").trim();
  const guest = (entry.guestTag || "").trim();
  return [entry.itemId, specs, addons, combo, note, guest].join("|");
}

export function computeCartLineTotalFen(line) {
  return assertFen(line.unitFen, "line.unitFen") * assertFen(line.qty, "line.qty");
}

export function computeBaseFees(cartItems, opts = {}, rules = {}) {
  const diningMode = opts.diningMode || "dine_in";
  const guestCount = Math.max(1, Number.isInteger(opts.guestCount) ? opts.guestCount : 1);
  const waiveTeaFee = Boolean(opts.waiveTeaFee);
  const teaRate = rules.tea_fee_per_guest_fen ?? 600;
  const deliveryBase = rules.delivery_base_fee_fen ?? 800;
  const deliveryFreeThreshold = rules.delivery_free_threshold_fen ?? 12800;

  const foodSubtotalFen = cartItems.reduce((acc, line) => acc + computeCartLineTotalFen(line), 0);
  const itemCount = cartItems.reduce((acc, line) => acc + line.qty, 0);

  if (itemCount === 0) {
    return {
      itemCount: 0,
      foodSubtotalFen: 0,
      teaFeeFen: 0,
      packagingFeeFen: 0,
      deliveryFeeBeforeCouponFen: 0,
      deliveryFreeByThreshold: false,
    };
  }

  const teaFeeFen = diningMode === "dine_in" && !waiveTeaFee ? guestCount * teaRate : 0;
  const packagingFeeFen =
    diningMode === "takeout" || diningMode === "delivery"
      ? cartItems.reduce((acc, line) => acc + assertFen(line.packagingFeeFen || 0, "packaging") * line.qty, 0)
      : 0;

  let deliveryFeeBeforeCouponFen = 0;
  let deliveryFreeByThreshold = false;
  if (diningMode === "delivery") {
    if (foodSubtotalFen >= deliveryFreeThreshold) {
      deliveryFeeBeforeCouponFen = 0;
      deliveryFreeByThreshold = true;
    } else {
      deliveryFeeBeforeCouponFen = deliveryBase;
    }
  }

  return {
    itemCount,
    foodSubtotalFen,
    teaFeeFen,
    packagingFeeFen,
    deliveryFeeBeforeCouponFen,
    deliveryFreeByThreshold,
  };
}

export function computeEligibleFoodFen(cartItems, coupon) {
  const allow = coupon.applicable_categories || [];
  const deny = coupon.excluded_categories || [];
  return cartItems.reduce((acc, line) => {
    if (allow.length && !allow.includes(line.category)) return acc;
    if (deny.length && deny.includes(line.category)) return acc;
    return acc + computeCartLineTotalFen(line);
  }, 0);
}

export function evaluateCoupon(coupon, cartItems, opts = {}, rules = {}) {
  const diningMode = opts.diningMode || "dine_in";
  const base = computeBaseFees(cartItems, opts, rules);
  const eligibleFoodFen = computeEligibleFoodFen(cartItems, coupon);

  if (base.itemCount === 0) {
    return { eligible: false, reason: "购物车为空", eligibleFoodFen, foodDiscountFen: 0, deliveryDiscountFen: 0, shortageFen: coupon.min_spend_fen || 0 };
  }
  if (coupon.dining_modes && !coupon.dining_modes.includes(diningMode)) {
    return { eligible: false, reason: "当前用餐模式不可用", eligibleFoodFen, foodDiscountFen: 0, deliveryDiscountFen: 0, shortageFen: 0 };
  }
  const minSpend = coupon.min_spend_fen || 0;
  if (eligibleFoodFen < minSpend) {
    return {
      eligible: false,
      reason: `符合条件菜品差 ${formatFen(minSpend - eligibleFoodFen)}`,
      eligibleFoodFen,
      foodDiscountFen: 0,
      deliveryDiscountFen: 0,
      shortageFen: minSpend - eligibleFoodFen,
    };
  }

  let foodDiscountFen = 0;
  let deliveryDiscountFen = 0;

  if (coupon.discount_type === "threshold_off") {
    foodDiscountFen = Math.min(base.foodSubtotalFen, coupon.discount_fen || 0);
  } else if (coupon.discount_type === "percent") {
    const pctOff = Math.round((eligibleFoodFen * (100 - coupon.discount_percent)) / 100);
    const capped = coupon.max_discount_fen ? Math.min(pctOff, coupon.max_discount_fen) : pctOff;
    foodDiscountFen = Math.min(base.foodSubtotalFen, capped);
  } else if (coupon.discount_type === "free_dish") {
    const targetCat = coupon.target_category;
    const candidates = cartItems.filter((l) => !targetCat || l.category === targetCat);
    if (!candidates.length) {
      return { eligible: false, reason: `需包含「${targetCat}」品类菜品`, eligibleFoodFen, foodDiscountFen: 0, deliveryDiscountFen: 0, shortageFen: 0 };
    }
    const minUnit = Math.min(...candidates.map((c) => c.unitFen));
    foodDiscountFen = Math.min(base.foodSubtotalFen, minUnit, coupon.discount_fen || minUnit);
  } else if (coupon.discount_type === "delivery_fee_waiver") {
    if (base.deliveryFeeBeforeCouponFen <= 0) {
      const msg = base.deliveryFreeByThreshold ? "已满足免配送费门槛，无需用券" : "无待减免配送费";
      return { eligible: false, reason: msg, eligibleFoodFen, foodDiscountFen: 0, deliveryDiscountFen: 0, shortageFen: 0 };
    }
    deliveryDiscountFen = Math.min(base.deliveryFeeBeforeCouponFen, coupon.discount_fen || base.deliveryFeeBeforeCouponFen);
  }

  return {
    eligible: foodDiscountFen > 0 || deliveryDiscountFen > 0,
    reason: "可用",
    eligibleFoodFen,
    foodDiscountFen,
    deliveryDiscountFen,
    shortageFen: 0,
  };
}

export function canCombineCoupons(selectedCoupons) {
  if (selectedCoupons.length <= 1) return { ok: true, reason: "" };
  for (const c of selectedCoupons) {
    if (!c.stackable) {
      return { ok: false, reason: `「${c.name}」为互斥券，不可与其他券叠加` };
    }
  }
  const seenGroups = new Set();
  for (const c of selectedCoupons) {
    if (c.stack_group) {
      if (seenGroups.has(c.stack_group)) {
        return { ok: false, reason: `同类优惠（${c.stack_group}）最多叠加 1 张` };
      }
      seenGroups.add(c.stack_group);
    }
  }
  return { ok: true, reason: "" };
}

export function computeOrderTotals(cartItems, opts = {}, allCoupons = [], selectedCouponIds = [], rules = {}) {
  const base = computeBaseFees(cartItems, opts, rules);
  const couponMap = new Map(allCoupons.map((c) => [c.id, c]));
  const picked = selectedCouponIds.map((id) => couponMap.get(id)).filter(Boolean);

  const stackCheck = canCombineCoupons(picked);
  let foodDiscountFen = 0;
  let deliveryDiscountFen = 0;
  const appliedCoupons = [];
  const rejectedCoupons = [];

  if (!stackCheck.ok) {
    rejectedCoupons.push({ id: picked.map((c) => c.id).join("+"), reason: stackCheck.reason });
  } else {
    for (const c of picked) {
      const ev = evaluateCoupon(c, cartItems, opts, rules);
      if (ev.eligible) {
        foodDiscountFen += ev.foodDiscountFen;
        deliveryDiscountFen += ev.deliveryDiscountFen;
        appliedCoupons.push({ id: c.id, name: c.name, foodDiscountFen: ev.foodDiscountFen, deliveryDiscountFen: ev.deliveryDiscountFen });
      } else {
        rejectedCoupons.push({ id: c.id, name: c.name, reason: ev.reason });
      }
    }
  }

  foodDiscountFen = Math.min(base.foodSubtotalFen, foodDiscountFen);
  deliveryDiscountFen = Math.min(base.deliveryFeeBeforeCouponFen, deliveryDiscountFen);

  const netFoodFen = base.foodSubtotalFen - foodDiscountFen;
  const netDeliveryFeeFen = base.deliveryFeeBeforeCouponFen - deliveryDiscountFen;
  const totalDiscountFen = foodDiscountFen + deliveryDiscountFen;
  const payableFen = netFoodFen + base.teaFeeFen + base.packagingFeeFen + netDeliveryFeeFen;

  return {
    ...base,
    foodDiscountFen,
    deliveryDiscountFen,
    totalDiscountFen,
    netFoodFen,
    netDeliveryFeeFen,
    payableFen,
    appliedCoupons,
    rejectedCoupons,
    stackValid: stackCheck.ok,
    stackError: stackCheck.ok ? "" : stackCheck.reason,
  };
}

export function findBestCouponCombo(cartItems, opts = {}, allCoupons = [], rules = {}) {
  const n = allCoupons.length;
  let bestIds = [];
  let bestTotals = computeOrderTotals(cartItems, opts, allCoupons, [], rules);

  const totalMasks = 1 << n;
  for (let mask = 1; mask < totalMasks; mask++) {
    const subset = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) subset.push(allCoupons[i]);
    }
    if (!canCombineCoupons(subset).ok) continue;
    // All selected coupons must actually be eligible to avoid pointless filler coupons
    let allEligible = true;
    for (const c of subset) {
      if (!evaluateCoupon(c, cartItems, opts, rules).eligible) {
        allEligible = false;
        break;
      }
    }
    if (!allEligible) continue;
    const ids = subset.map((c) => c.id);
    const t = computeOrderTotals(cartItems, opts, allCoupons, ids, rules);
    const idKey = ids.slice().sort().join(",");
    const bestKey = bestIds.slice().sort().join(",");
    if (
      t.payableFen < bestTotals.payableFen ||
      (t.payableFen === bestTotals.payableFen && ids.length < bestIds.length) ||
      (t.payableFen === bestTotals.payableFen && ids.length === bestIds.length && idKey < bestKey)
    ) {
      bestIds = ids;
      bestTotals = t;
    }
  }

  return { couponIds: bestIds, totals: bestTotals };
}

export function computeNextThresholdHint(cartItems, opts = {}, allCoupons = [], rules = {}) {
  const diningMode = opts.diningMode || "dine_in";
  let best = null;
  for (const c of allCoupons) {
    if (c.discount_type !== "threshold_off") continue;
    if (c.dining_modes && !c.dining_modes.includes(diningMode)) continue;
    const ev = evaluateCoupon(c, cartItems, opts, rules);
    if (!ev.eligible && ev.shortageFen > 0) {
      const progress = Math.min(100, Math.round((ev.eligibleFoodFen / c.min_spend_fen) * 100));
      if (!best || ev.shortageFen < best.shortageFen) {
        best = {
          couponId: c.id,
          couponName: c.name,
          eligibleFoodFen: ev.eligibleFoodFen,
          minSpendFen: c.min_spend_fen,
          shortageFen: ev.shortageFen,
          discountFen: c.discount_fen,
          progressPct: progress,
        };
      }
    }
  }
  return best;
}

/**
 * Deterministic AA equal split with remainder distributed +1 fen to first `rem` shares.
 * Guarantees sum(shares) === totalFen and max(shares) - min(shares) <= 1.
 */
export function splitEqual(totalFen, people) {
  assertFen(totalFen, "totalFen");
  const count = Math.max(1, Math.floor(Number(people) || 1));
  const base = Math.floor(totalFen / count);
  const rem = totalFen % count;
  const shares = [];
  for (let i = 0; i < count; i++) {
    shares.push(base + (i < rem ? 1 : 0));
  }
  return shares;
}

/**
 * Allocate an integer amount across non-negative integer weights using Largest Remainder Method.
 * Guarantees sum(allocated) === amountFen.
 */
export function allocateByWeights(amountFen, weights) {
  assertFen(amountFen, "amountFen");
  const n = weights.length;
  if (n === 0) return [];
  const totalWeight = weights.reduce((a, w) => a + Math.max(0, w), 0);
  if (totalWeight === 0) return splitEqual(amountFen, n);

  const floors = [];
  const remainders = [];
  let sumFloor = 0;
  for (let i = 0; i < n; i++) {
    const num = amountFen * Math.max(0, weights[i]);
    const fl = Math.floor(num / totalWeight);
    const rem = num % totalWeight;
    floors.push(fl);
    remainders.push({ i, rem });
    sumFloor += fl;
  }
  let left = amountFen - sumFloor;
  remainders.sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (let k = 0; k < left; k++) {
    floors[remainders[k].i] += 1;
  }
  return floors;
}

/**
 * Split bill by guest tag attribution.
 * Untagged dishes + tea/packaging/net delivery are shared equally across guests;
 * food discounts are allocated proportionally to each guest's pre-discount food share.
 * Guarantees sum(result.map(r => r.amountFen)) === totals.payableFen (0 fen error).
 */
export function splitByGuest(cartItems, totals, guestCount = 2) {
  const namesSet = new Set();
  for (const line of cartItems) {
    const g = (line.guestTag || "").trim();
    if (g) namesSet.add(g);
  }
  const names = Array.from(namesSet);
  const targetCount = Math.max(1, guestCount, names.length);
  for (let i = names.length + 1; i <= targetCount; i++) {
    const fallback = `食客${i}`;
    if (!names.includes(fallback)) names.push(fallback);
  }

  const directFood = new Array(names.length).fill(0);
  let sharedFood = 0;
  for (const line of cartItems) {
    const g = (line.guestTag || "").trim();
    const lt = computeCartLineTotalFen(line);
    if (g) {
      const idx = names.indexOf(g);
      if (idx >= 0) directFood[idx] += lt;
      else sharedFood += lt;
    } else {
      sharedFood += lt;
    }
  }

  const sharedFoodShares = splitEqual(sharedFood, names.length);
  const preDiscountFood = directFood.map((v, idx) => v + sharedFoodShares[idx]);
  const discountShares = allocateByWeights(totals.foodDiscountFen || 0, preDiscountFood);
  const feesPool = (totals.teaFeeFen || 0) + (totals.packagingFeeFen || 0) + (totals.netDeliveryFeeFen || 0);
  const feeShares = splitEqual(feesPool, names.length);

  return names.map((name, idx) => {
    const foodRawFen = preDiscountFood[idx];
    const discountFen = discountShares[idx];
    const feeFen = feeShares[idx];
    const amountFen = Math.max(0, foodRawFen - discountFen) + feeFen;
    return { name, directFoodFen: directFood[idx], sharedFoodFen: sharedFoodShares[idx], discountFen, feeFen, amountFen };
  });
}
