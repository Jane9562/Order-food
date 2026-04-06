const store = require("../../utils/store");
const service = require("../../utils/service");

Page({
  data: {
    scope: "mine",
    orders: [],
    tabs: [
      { key: "mine", label: "我的订单" },
      { key: "all", label: "全家订单" }
    ]
  },

  onShow() {
    this.loadOrders();
  },

  switchScope(event) {
    this.setData({
      scope: event.currentTarget.dataset.key
    });
    this.loadOrders();
  },

  async loadOrders() {
    const orders = (await service.getOrders(this.data.scope)).map((item) => ({
      ...item,
      totalAmountLabel: store.toMoney(item.totalAmount)
    }));

    this.setData({
      orders
    });
  }
});
