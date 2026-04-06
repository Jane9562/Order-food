# Cloud Functions

当前工程已经预留了云函数名称与前端 `service` 层的调用契约：

- `login`
- `createDailyMenu`
- `updateTodayMenu`
- `submitOrder`
- `getDailySummary`
- `getOrders`
- `getStats`
- `saveDish`
- `deleteDish`
- `toggleDishStatus`
- `saveCategory`
- `deleteCategory`

## 当前状态

这些云函数目前还是首版占位实现，目的是先把前后端接口名称固定下来。

前端默认仍使用本地 mock 数据：

- 配置文件：`utils/config.js`
- 默认值：`dataSource: "local"`

## 切换到云开发的下一步

1. 在微信开发者工具中创建云环境。
2. 为每个云函数安装 `wx-server-sdk`。
3. 创建数据库集合：
   - `users`
   - `categories`
   - `dishes`
   - `dailyMenus`
   - `orders`
4. 将各函数的占位逻辑替换为真实数据库读写。
5. 把 `utils/config.js` 中的 `dataSource` 改为 `"cloud"`。
