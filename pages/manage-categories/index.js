const service = require("../../utils/service");

Page({
  data: {
    categories: [],
    form: {
      id: "",
      name: "",
      sort: ""
    },
    showForm: false
  },

  onShow() {
    this.loadPageData();
  },

  async loadPageData() {
    this.setData({
      categories: await service.getCategories()
    });
  },

  openCreate() {
    this.setData({
      showForm: true,
      form: {
        id: "",
        name: "",
        sort: String(this.data.categories.length + 1)
      }
    });
  },

  openEdit(event) {
    const category = this.data.categories.find((item) => item.id === event.currentTarget.dataset.id);
    this.setData({
      showForm: true,
      form: {
        id: category.id,
        name: category.name,
        sort: String(category.sort)
      }
    });
  },

  handleInput(event) {
    const field = event.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: event.detail.value
    });
  },

  closeForm() {
    this.setData({
      showForm: false
    });
  },

  async saveCategory() {
    try {
      await service.saveCategory(this.data.form);
      wx.showToast({
        title: "分类已保存"
      });
      this.setData({
        showForm: false
      });
      await this.loadPageData();
    } catch (error) {
      wx.showToast({
        title: error.message,
        icon: "none"
      });
    }
  },

  async deleteCategory(event) {
    try {
      await service.deleteCategory(event.currentTarget.dataset.id);
      await this.loadPageData();
    } catch (error) {
      wx.showToast({
        title: error.message,
        icon: "none"
      });
    }
  }
});
