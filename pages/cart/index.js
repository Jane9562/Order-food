const store = require("../../utils/store");
const service = require("../../utils/service");

async function buildCartView() {
  const cartItems = await service.getCart();
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.quantity * item.price, 0);

  return {
    cartItems: cartItems.map((item) => ({
      ...item,
      subtotal: store.toMoney(item.price * item.quantity),
      priceLabel: store.toMoney(item.price)
    })),
    totalCount,
    totalAmount: store.toMoney(totalAmount)
  };
}

Page({
  data: {
    cartItems: [],
    totalCount: 0,
    totalAmount: "0.00",
    remark: "",
    currentUser: null
  },

  onShow() {
    this.loadPageData();
  },

  async loadPageData() {
    const cartView = await buildCartView();
    this.setData({
      currentUser: await service.getCurrentUser(),
      cartItems: cartView.cartItems,
      totalCount: cartView.totalCount,
      totalAmount: cartView.totalAmount
    });
  },

  async handleStep(event) {
    const { id, delta } = event.currentTarget.dataset;
    await service.changeCartItem(id, Number(delta));
    await this.loadPageData();
  },

  handleRemarkInput(event) {
    this.setData({
      remark: event.detail.value
    });
  },

  async handleSubmit() {
    try {
      const order = await service.submitOrder({
        remark: this.data.remark
      });

      wx.showModal({
        title: "下单成功",
        content: `订单号：${order.orderNo}`,
        showCancel: false,
        success: () => {
          wx.switchTab({
            url: "/pages/orders/index"
          });
        }
      });
    } catch (error) {
      wx.showToast({
        title: error.message,
        icon: "none"
      });
    }
  }
});
