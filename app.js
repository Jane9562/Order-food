App({
  globalData: {
    appName: "家庭群点餐"
  },

  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        traceUser: true
      });
    }
  }
});
