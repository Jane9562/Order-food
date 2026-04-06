const service = require("../../utils/service");

Page({
  data: {
    menu: null,
    dishCount: 0,
    form: {
      title: "",
      cutoffTime: "20:00"
    }
  },

  onShow() {
    this.loadPageData();
  },

  async loadPageData() {
    const menu = await service.ensureTodayMenu();

    this.setData({
      menu,
      dishCount: menu.items.length,
      form: {
        title: menu.title,
        cutoffTime: menu.cutoffTime
      }
    });
  },

  handleTitleInput(event) {
    this.setData({
      "form.title": event.detail.value
    });
  },

  handleTimeChange(event) {
    this.setData({
      "form.cutoffTime": event.detail.value
    });
  },

  async saveSettings() {
    await service.updateTodayMenu(this.data.form);
    wx.showToast({
      title: "已保存"
    });
    await this.loadPageData();
  },

  async refreshMenu() {
    await service.refreshTodayMenu();
    wx.showToast({
      title: "菜单已刷新"
    });
    await this.loadPageData();
  },

  async publishMenu() {
    await service.publishTodayMenu();
    wx.showToast({
      title: "已发布"
    });
    await this.loadPageData();
  },

  async closeMenu() {
    await service.closeTodayMenu();
    wx.showToast({
      title: "已关闭"
    });
    await this.loadPageData();
  },

  async markShared() {
    await service.markTodayMenuShared();
    wx.showToast({
      title: "已标记分享"
    });
    await this.loadPageData();
  },

  goDishManage() {
    wx.navigateTo({
      url: "/pages/manage-dishes/index"
    });
  },

  onShareAppMessage() {
    const menu = this.data.menu;

    if (menu && menu.status === "published") {
      service.markTodayMenuShared();
    }

    return {
      title: menu ? `${menu.title}，快来点餐` : "家庭群点餐",
      path: "/pages/menu/index"
    };
  }
});
