const service = require("../../utils/service");

Page({
  data: {
    currentUser: null,
    users: []
  },

  onShow() {
    this.loadPageData();
  },

  async loadPageData() {
    this.setData({
      currentUser: await service.getCurrentUser(),
      users: await service.getUsers()
    });
  },

  async switchUser(event) {
    await service.switchCurrentUser(event.currentTarget.dataset.id);
    wx.showToast({
      title: "已切换成员"
    });
    await this.loadPageData();
  },

  goPage(event) {
    wx.navigateTo({
      url: event.currentTarget.dataset.url
    });
  }
});
