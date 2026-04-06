const service = require("../../utils/service");

Page({
  data: {
    dailyAmount: "0.00",
    weeklyAmount: "0.00",
    monthlyAmount: "0.00",
    orderCount: 0,
    topDishes: []
  },

  async onShow() {
    const stats = await service.getStats();
    this.setData(stats);
  }
});
