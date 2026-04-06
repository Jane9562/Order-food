const store = require("../../utils/store");
const service = require("../../utils/service");

function buildDishGroups(menu, categories, cartItems) {
  if (!menu) {
    return [];
  }

  const quantityMap = cartItems.reduce((map, item) => {
    map[item.dishId] = item.quantity;
    return map;
  }, {});

  return categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      dishes: menu.items
        .filter((item) => item.categoryId === category.id)
        .sort((a, b) => (a.sort || 0) - (b.sort || 0))
        .map((item) => ({
          ...item,
          quantity: quantityMap[item.dishId] || 0,
          priceLabel: store.toMoney(item.price)
        }))
    }))
    .filter((group) => group.dishes.length > 0);
}

Page({
  data: {
    currentUser: null,
    menu: null,
    groups: [],
    cartCount: 0,
    cartAmount: "0.00",
    canOrder: false,
    menuReady: false
  },

  onShow() {
    this.loadPageData();
  },

  async loadPageData() {
    const currentUser = await service.getCurrentUser();
    const menu = await service.getTodayMenu();
    const categories = await service.getCategories();
    const cartItems = await service.getCart();
    const cartSummary = await service.getCartSummary();
    const menuReady = !!menu && (menu.status === "published" || menu.status === "closed");
    const canOrder = !!menu && menu.status === "published" && !store.isMenuPastCutoff(menu);

    this.setData({
      currentUser,
      menu,
      groups: buildDishGroups(menuReady ? menu : null, categories, cartItems),
      cartCount: cartSummary.count,
      cartAmount: cartSummary.amount,
      canOrder,
      menuReady
    });
  },

  async handleAdd(event) {
    try {
      await service.changeCartItem(event.currentTarget.dataset.id, 1);
      await this.loadPageData();
    } catch (error) {
      wx.showToast({ title: error.message, icon: "none" });
    }
  },

  async handleSub(event) {
    try {
      await service.changeCartItem(event.currentTarget.dataset.id, -1);
      await this.loadPageData();
    } catch (error) {
      wx.showToast({ title: error.message, icon: "none" });
    }
  },

  goCart() {
    wx.navigateTo({
      url: "/pages/cart/index"
    });
  },

  goDailyMenu() {
    wx.navigateTo({
      url: "/pages/daily-menu/index"
    });
  }
});
