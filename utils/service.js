const config = require("./config");
const store = require("./store");

async function callCloudFunction(name, data = {}) {
  if (!wx.cloud) {
    throw new Error("当前环境未启用云开发");
  }

  const result = await wx.cloud.callFunction({
    name,
    data
  });

  const payload = result.result || {};

  if (payload.code && payload.code !== 0) {
    throw new Error(payload.message || "云函数调用失败");
  }

  return payload.data;
}

async function execute(localHandler, cloudName, cloudData) {
  const shouldUseCloud = config.dataSource === "cloud";

  if (shouldUseCloud && cloudName) {
    try {
      return await callCloudFunction(cloudName, cloudData);
    } catch (error) {
      if (!config.cloudFallbackToLocal) {
        throw error;
      }
    }
  }

  return localHandler();
}

module.exports = {
  getCurrentUser() {
    return execute(() => store.getCurrentUser(), "login");
  },

  switchCurrentUser(userId) {
    return execute(() => store.switchCurrentUser(userId));
  },

  getUsers() {
    return execute(() => store.getUsers());
  },

  getCategories() {
    return execute(() => store.getCategories());
  },

  saveCategory(payload) {
    return execute(() => store.saveCategory(payload), "saveCategory", payload);
  },

  deleteCategory(categoryId) {
    return execute(() => store.deleteCategory(categoryId), "deleteCategory", { categoryId });
  },

  getDishes() {
    return execute(() => store.getDishes());
  },

  saveDish(payload) {
    return execute(() => store.saveDish(payload), "saveDish", payload);
  },

  deleteDish(dishId) {
    return execute(() => store.deleteDish(dishId), "deleteDish", { dishId });
  },

  toggleDishStatus(dishId) {
    return execute(() => store.toggleDishStatus(dishId), "toggleDishStatus", { dishId });
  },

  getTodayMenu() {
    return execute(() => store.getTodayMenu());
  },

  ensureTodayMenu() {
    return execute(() => store.ensureTodayMenu(), "createDailyMenu");
  },

  refreshTodayMenu() {
    return execute(() => store.refreshTodayMenu(), "updateTodayMenu", { action: "refresh" });
  },

  updateTodayMenu(payload) {
    return execute(() => store.updateTodayMenu(payload), "updateTodayMenu", { action: "update", payload });
  },

  publishTodayMenu() {
    return execute(() => store.publishTodayMenu(), "updateTodayMenu", { action: "publish" });
  },

  markTodayMenuShared() {
    return execute(() => store.markTodayMenuShared(), "updateTodayMenu", { action: "markShared" });
  },

  closeTodayMenu() {
    return execute(() => store.closeTodayMenu(), "updateTodayMenu", { action: "close" });
  },

  getCart() {
    return execute(() => store.getCart());
  },

  changeCartItem(dishId, delta) {
    return execute(() => store.changeCartItem(dishId, delta));
  },

  clearCart() {
    return execute(() => store.clearCart());
  },

  getCartSummary() {
    return execute(() => store.getCartSummary());
  },

  submitOrder(payload) {
    return execute(() => store.submitOrder(payload), "submitOrder", payload);
  },

  getOrders(scope = "mine") {
    return execute(() => store.getOrders(scope), "getOrders", { scope });
  },

  getSummary() {
    return execute(() => store.getSummary(), "getDailySummary");
  },

  getStats() {
    return execute(() => store.getStats(), "getStats");
  }
};
