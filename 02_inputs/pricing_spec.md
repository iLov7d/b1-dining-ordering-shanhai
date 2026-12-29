# 整数分（分）价格核算与业务规则规范

> 所有金额在内存、数据文件与计算引擎中一律以**非负整数「分」（fen，1 元 = 100 分）**表示，仅在 UI 展示层通过 `formatFen(fen)` 格式化为 `¥XX.XX`，彻底杜绝 IEEE-754 浮点舍入漂移。

## 1. 单品行项目小计（Line Subtotal）
设菜品基础价为 $p_{\text{base}}$，已选规格组选项加价之和为 $\Delta_{\text{spec}}$，加料选项加价之和为 $\Delta_{\text{addon}}$，数量为 $q \ge 1$：
$$u = p_{\text{base}} + \Delta_{\text{spec}} + \Delta_{\text{addon}}, \qquad L = u \times q$$
- **SKU 唯一签名（合并键）**：`itemId | sorted(specOptionIds) | sorted(addonOptionIds) | sorted(comboSlotChoices) | note | guestTag`。仅签名完全一致时合并数量。
- **约束校验**：每个选项组必须满足 `minSelect <= count(selected) <= maxSelect`；`required=true` 且 `minSelect < 1` 时强制至少选 1 项。

## 2. 多槽位套餐价格（Combo Subtotal）
设套餐基础价为 $p_{\text{combo}}$，各槽位选中项的升级差价（`upgrade_delta_fen`）之和为 $\Delta_{\text{slot}}$：
$$u_{\text{combo}} = p_{\text{combo}} + \Delta_{\text{slot}}, \qquad L_{\text{combo}} = u_{\text{combo}} \times q$$
- 任一槽位未满足 `[minSelect, maxSelect]` 时，`validateComboSelection()` 返回 `{ valid: false, missingSlots: [...] }`，UI 禁止加入购物车。

## 3. 附加费用规则（Fees）
设菜品折前总额 $S_{\text{food}} = \sum L_i$：
1. **堂食茶位费（`tea_fee_fen`）**：仅 `diningMode === "dine_in"` 且未开启「减免茶位费」且购物车非空时计收：`guestCount × 600`（¥6.00/位）。
2. **包装费（`packaging_fee_fen`）**：仅 `diningMode ∈ {"takeout", "delivery"}` 时计收；每个标有 `packaging_fee_fen > 0` 的菜品/套餐行按 `item.packaging_fee_fen × q` 累加（默认单菜 ¥2.00，饮品 ¥1.00，套餐 ¥3.00）。
3. **配送费（`delivery_fee_fen`）**：仅 `diningMode === "delivery"` 且购物车非空时，基础 ¥8.00（`800` 分）；若菜品折前总额 $S_{\text{food}} \ge 12800$ 分（¥128.00）或应用了合法的免配送费券，则配送费为 `0`。

## 4. 优惠券门槛、互斥与最优组合（Coupons）
1. **合格凑单额（`eligibleFoodFen`）**：
   - 仅统计满足以下全部条件的菜品行：`category ∈ applicable_categories`（若非空）且 `category ∉ excluded_categories`（如 `combo` 或 `drink` 被排除）。
   - **不含**茶位费、包装费、配送费。
2. **用餐模式校验**：`diningMode` 必须在 `coupon.dining_modes` 内。
3. **折扣额计算（均取整数分）**：
   - `threshold_off`：`discount_fen`。
   - `percent`：`Math.round(eligibleFoodFen * (100 - discount_percent) / 100)`，受 `max_discount_fen` 封顶（若有）。
   - `free_dish`：仅当购物车存在指定品类/目标菜品（或 `min_spend_fen` 满足）时抵扣该类最低价合格单品 1 份（不超过 `discount_fen` 上限）。
   - `delivery_fee_waiver`：仅当基础配送费 `baseDeliveryFeeFen > 0` 时减免 `baseDeliveryFeeFen`。
4. **互斥与叠加规则**：
   - 任意两张同时选中的优惠券必须**均**为 `stackable === true`（例如：免配送费券 `FREEDEL` 为 `stackable: true`，可与一张 `stackable: true` 的满减券叠加，而 `DISC88` 88 折券与 `NEW15` 新客券均为 `stackable: false`，只能单用）。
   - 菜品折扣总额不超过 `S_food`（严禁出现负菜品总额）。
5. **最优组合搜索（`findBestCouponCombo`）**：
   - 枚举空集、全部合法单券以及全部合法 `stackable` 双券/多券子集（$N=6$ 时最多 $2^6 = 64$ 种），计算最终实付 `payableFen`；
   - 选择 `payableFen` 最小（同价时优先用券数量更少、再按 ID 字典序最小确定性决胜）的组合。

## 5. 最终实付与分账守恒（Split-Bill Conservation）
$$\text{payableFen} = \max(0, S_{\text{food}} - D_{\text{food}}) + F_{\text{tea}} + F_{\text{pack}} + F_{\text{deliv}} - D_{\text{deliv}}$$
其中 $D_{\text{food}}$ 为菜品折让，$D_{\text{deliv}}$ 为免配送费抵扣（$D_{\text{deliv}} \le F_{\text{deliv}}$）。

- **AA 均摊（`splitEqual(totalFen, people)`）**：
  - `base = Math.floor(totalFen / people)`，`rem = totalFen % people`；
  - 前 `rem` 位应付 `base + 1` 分，其余 `people - rem` 位应付 `base` 分；
  - 保证 `sum(shares) === totalFen` 且任意两人差额 `<= 1` 分。
- **按食客分摊（`splitByGuest(cartItems, totals, guestNames)`）**：
  - 先按每个条目的 `guestTag` 归集各自原始菜品额（未标记者计入「公摊」）；
  - 公摊池（未标记菜品 + 茶位费 + 包装费 + 净配送费）均摊至全体食客；
  - 菜品优惠 $D_{\text{food}}$ 按各食客原始分摊前菜品份额比例用**最大余数法（Largest Remainder Method）**分配，确保每人分摊之和严格等于 `payableFen`（0 分误差）。

## 6. 订单幂等与状态机
- 订单状态仅允许沿单向图转移：
  `draft -> submitted -> cooking -> served -> paid`（以及 `submitted -> cancelled` 异常撤单分支，其他非法跳跃被 `transitionOrder()` 拒绝）。
- 同一购物车快照在 `submitted` 前携带 `checkoutToken`；相同 token 重复调用 `submitOrder()` 仅返回既有订单，不重复生成。
