# 山海小馆参考成品运行与验证说明

## 干净环境启动（零安装依赖、零外链 CDN）
在项目根目录 `b1_dining_ordering_shanhai/` 下执行任意其一：
```bash
python3 -m http.server 8080
# 或
npx serve . -l 8080
```
打开浏览器访问 `http://localhost:8080/03_reference_solution/` 即可交互体验全部功能（无构建步骤、无外部字体/图片/CDN 请求）。

## 核心架构
- `src/pricing.js`：DOM 无关纯整数分（`fen`）核算引擎（规格/加料/套餐差价、过敏原检测、优惠券门槛与互斥校验、最优组合搜索、AA/按食客最大余数法凑分守恒）。
- `src/store.js`：DOM 无关多桌状态机（`T01`–`T12` + `TAKEOUT` + `DELIVERY`、SKU 签名合并、转台/合台、幂等下单、后厨 KDS 状态流转、品类销售统计与收据 JSON 导出）。
- `src/data.js`：与 `02_inputs/menu_data.json` 严格一致的菜单、套餐、优惠券与桌台数据。
- `assets/dish_art.js` & `assets/brand_mark.svg`：全原创内联 SVG 品牌印章与 27 组菜品/饮品/套餐插画。
- `src/ui.js` / `index.html` / `styles.css`：响应式三栏桌面端 + 移动端悬浮结算抽屉 + 无障碍弹窗与打印样式。

## 键盘快捷键
- `/`：聚焦搜索框
- `Alt+C`：聚焦右侧购物车（移动端展开抽屉）
- `Esc`：关闭弹窗或抽屉

## 自动化验证复跑命令
```bash
python3 verify/check_package.py
node verify/test_pricing.mjs
```
