const store = require("../../utils/store");
const service = require("../../utils/service");

Page({
  data: {
    menu: null,
    todayOrderCount: 0,
    todayAmount: "0.00",
    orderedUsers: [],
    pendingUsers: [],
    dishTotals: [],
    latestOrders: []
  },

  onShow() {
    this.loadSummary();
  },

  async loadSummary() {
    const summary = await service.getSummary();

    this.setData({
      menu: summary.menu,
      todayOrderCount: summary.todayOrderCount,
      todayAmount: summary.todayAmount,
      orderedUsers: summary.orderedUsers,
      pendingUsers: summary.pendingUsers,
      dishTotals: summary.dishTotals.map((item) => ({
        ...item,
        amountLabel: store.toMoney(item.amount)
      })),
      latestOrders: summary.orders.slice(0, 5).map((item) => ({
        ...item,
        totalAmountLabel: store.toMoney(item.totalAmount)
      }))
    });
  },

  goDailyMenu() {
    wx.navigateTo({
      url: "/pages/daily-menu/index"
    });
  },

  goStats() {
    wx.navigateTo({
      url: "/pages/stats/index"
    });
  }
});
