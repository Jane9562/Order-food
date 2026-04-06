const store = require("../../utils/store");
const service = require("../../utils/service");

function getEmptyForm(categoryId) {
  return {
    id: "",
    name: "",
    price: "",
    categoryId: categoryId || "",
    description: "",
    status: "on"
  };
}

Page({
  data: {
    dishes: [],
    categories: [],
    categoryIndex: 0,
    showForm: false,
    formTitle: "新增菜品",
    form: getEmptyForm("")
  },

  onShow() {
    this.loadPageData();
  },

  async loadPageData() {
    const categories = await service.getCategories();
    const defaultCategoryId = categories.length ? categories[0].id : "";
    const currentCategoryId = this.data.form.categoryId || defaultCategoryId;
    const categoryIndex = Math.max(categories.findIndex((item) => item.id === currentCategoryId), 0);

    this.setData({
      dishes: (await service.getDishes()).map((item) => {
        const matchedCategory = categories.find((category) => category.id === item.categoryId);

        return {
          ...item,
          priceLabel: store.toMoney(item.price),
          categoryName: matchedCategory ? matchedCategory.name : "未分类"
        };
      }),
      categories,
      categoryIndex,
      form: {
        ...this.data.form,
        categoryId: categories[categoryIndex] ? categories[categoryIndex].id : ""
      }
    });
  },

  openCreate() {
    const categories = this.data.categories;
    this.setData({
      showForm: true,
      formTitle: "新增菜品",
      categoryIndex: 0,
      form: getEmptyForm(categories[0] ? categories[0].id : "")
    });
  },

  openEdit(event) {
    const dishId = event.currentTarget.dataset.id;
    const dish = this.data.dishes.find((item) => item.id === dishId);
    const categoryIndex = Math.max(this.data.categories.findIndex((item) => item.id === dish.categoryId), 0);

    this.setData({
      showForm: true,
      formTitle: "编辑菜品",
      categoryIndex,
      form: {
        id: dish.id,
        name: dish.name,
        price: String(dish.price),
        categoryId: dish.categoryId,
        description: dish.description,
        status: dish.status
      }
    });
  },

  closeForm() {
    this.setData({
      showForm: false
    });
  },

  handleInput(event) {
    const field = event.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: event.detail.value
    });
  },

  handleCategoryChange(event) {
    const categoryIndex = Number(event.detail.value);
    const category = this.data.categories[categoryIndex];

    this.setData({
      categoryIndex,
      "form.categoryId": category ? category.id : ""
    });
  },

  handleStatusChange(event) {
    this.setData({
      "form.status": event.detail.value ? "on" : "off"
    });
  },

  async saveDish() {
    try {
      await service.saveDish(this.data.form);
      wx.showToast({
        title: "已保存"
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

  async toggleStatus(event) {
    await service.toggleDishStatus(event.currentTarget.dataset.id);
    await this.loadPageData();
  },

  deleteDish(event) {
    const dishId = event.currentTarget.dataset.id;
    wx.showModal({
      title: "删除菜品",
      content: "删除后不会影响历史订单，但会从菜品库移除。",
      success: async (res) => {
        if (!res.confirm) {
          return;
        }

        try {
          await service.deleteDish(dishId);
          await this.loadPageData();
        } catch (error) {
          wx.showToast({
            title: error.message,
            icon: "none"
          });
        }
      }
    });
  }
});
