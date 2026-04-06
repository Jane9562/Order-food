const DB_KEY = "family_ordering_db_v1";
const CART_PREFIX = "family_ordering_cart_v1";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function pad(num) {
  return String(num).padStart(2, "0");
}

function formatDate(date = new Date()) {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  return `${year}-${month}-${day}`;
}

function formatDateTime(date = new Date()) {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
}

function toMoney(value) {
  return Number(value || 0).toFixed(2);
}

function compareSort(a, b) {
  return (a.sort || 0) - (b.sort || 0);
}

function getStorageSync(key) {
  try {
    return wx.getStorageSync(key);
  } catch (error) {
    return null;
  }
}

function setStorageSync(key, value) {
  try {
    wx.setStorageSync(key, value);
  } catch (error) {
    return null;
  }

  return value;
}

function getDefaultState() {
  const now = formatDate();
  const timeNow = formatDateTime();
  const categories = [
    { id: "cat_main", name: "主食", sort: 1, status: "on", isDeleted: false, createdAt: timeNow, updatedAt: timeNow },
    { id: "cat_hot", name: "热菜", sort: 2, status: "on", isDeleted: false, createdAt: timeNow, updatedAt: timeNow },
    { id: "cat_cold", name: "凉菜", sort: 3, status: "on", isDeleted: false, createdAt: timeNow, updatedAt: timeNow },
    { id: "cat_soup", name: "汤", sort: 4, status: "on", isDeleted: false, createdAt: timeNow, updatedAt: timeNow }
  ];
  const dishes = [
    { id: "dish_1", name: "番茄炒蛋", price: 18, categoryId: "cat_hot", description: "家常必备，酸甜开胃。", imageUrl: "", status: "on", sort: 1, isDeleted: false, createdBy: "user_admin", createdAt: timeNow, updatedAt: timeNow },
    { id: "dish_2", name: "红烧排骨", price: 38, categoryId: "cat_hot", description: "软烂入味，适合全家分享。", imageUrl: "", status: "on", sort: 2, isDeleted: false, createdBy: "user_admin", createdAt: timeNow, updatedAt: timeNow },
    { id: "dish_3", name: "凉拌黄瓜", price: 12, categoryId: "cat_cold", description: "清爽解腻。", imageUrl: "", status: "on", sort: 1, isDeleted: false, createdBy: "user_admin", createdAt: timeNow, updatedAt: timeNow },
    { id: "dish_4", name: "紫菜蛋花汤", price: 16, categoryId: "cat_soup", description: "清淡适口。", imageUrl: "", status: "on", sort: 1, isDeleted: false, createdBy: "user_admin", createdAt: timeNow, updatedAt: timeNow },
    { id: "dish_5", name: "米饭", price: 2, categoryId: "cat_main", description: "默认主食。", imageUrl: "", status: "on", sort: 1, isDeleted: false, createdBy: "user_admin", createdAt: timeNow, updatedAt: timeNow }
  ];
  const users = [
    { id: "user_admin", openid: "mock_admin", nickName: "妈妈", avatarUrl: "", familyId: "family_demo", role: "admin", createdAt: timeNow, updatedAt: timeNow },
    { id: "user_2", openid: "mock_user2", nickName: "爸爸", avatarUrl: "", familyId: "family_demo", role: "member", createdAt: timeNow, updatedAt: timeNow },
    { id: "user_3", openid: "mock_user3", nickName: "我", avatarUrl: "", familyId: "family_demo", role: "member", createdAt: timeNow, updatedAt: timeNow }
  ];
  const dailyMenus = [
    {
      id: "menu_today",
      date: now,
      title: "今日家庭菜单",
      items: dishes
        .filter((item) => item.status === "on" && !item.isDeleted)
        .sort(compareSort)
        .map((item) => ({
          dishId: item.id,
          name: item.name,
          price: Number(item.price),
          categoryId: item.categoryId,
          imageUrl: item.imageUrl,
          status: item.status,
          sort: item.sort
        })),
      cutoffTime: "20:00",
      status: "published",
      shareState: "pending",
      createdAt: timeNow,
      updatedAt: timeNow
    }
  ];

  return {
    version: 1,
    currentUserId: "user_admin",
    users,
    categories,
    dishes,
    dailyMenus,
    orders: []
  };
}

function getState() {
  let db = getStorageSync(DB_KEY);

  if (!db || !db.version) {
    db = getDefaultState();
    setStorageSync(DB_KEY, db);
  }

  return clone(db);
}

function saveState(db) {
  setStorageSync(DB_KEY, db);
  return clone(db);
}

function withState(updater) {
  const db = getState();
  updater(db);
  return saveState(db);
}

function getCurrentUser() {
  const db = getState();
  return db.users.find((item) => item.id === db.currentUserId) || db.users[0];
}

function switchCurrentUser(userId) {
  const db = withState((draft) => {
    draft.currentUserId = userId;
  });

  return db.users.find((item) => item.id === userId) || db.users[0];
}

function getUsers() {
  return getState().users;
}

function getCategories() {
  return getState()
    .categories
    .filter((item) => !item.isDeleted && item.status === "on")
    .sort(compareSort);
}

function saveCategory(payload) {
  return withState((draft) => {
    const now = formatDateTime();
    const category = draft.categories.find((item) => item.id === payload.id);

    if (category) {
      category.name = payload.name;
      category.sort = Number(payload.sort || category.sort || 1);
      category.updatedAt = now;
      return;
    }

    draft.categories.push({
      id: createId("cat"),
      name: payload.name,
      sort: Number(payload.sort || draft.categories.length + 1),
      status: "on",
      isDeleted: false,
      createdAt: now,
      updatedAt: now
    });
  });
}

function deleteCategory(categoryId) {
  const db = getState();
  const hasDish = db.dishes.some((item) => !item.isDeleted && item.categoryId === categoryId);

  if (hasDish) {
    throw new Error("请先处理该分类下的菜品");
  }

  return withState((draft) => {
    const category = draft.categories.find((item) => item.id === categoryId);

    if (category) {
      category.isDeleted = true;
      category.updatedAt = formatDateTime();
    }
  });
}

function getDishes() {
  return getState()
    .dishes
    .filter((item) => !item.isDeleted)
    .sort((a, b) => {
      if (a.categoryId === b.categoryId) {
        return compareSort(a, b);
      }

      return String(a.categoryId).localeCompare(String(b.categoryId));
    });
}

function saveDish(payload) {
  if (!payload.name) {
    throw new Error("菜品名称不能为空");
  }

  if (Number(payload.price) < 0 || Number.isNaN(Number(payload.price))) {
    throw new Error("菜品价格格式不正确");
  }

  return withState((draft) => {
    const now = formatDateTime();
    const dish = draft.dishes.find((item) => item.id === payload.id);

    if (dish) {
      dish.name = payload.name;
      dish.price = Number(payload.price);
      dish.categoryId = payload.categoryId;
      dish.description = payload.description || "";
      dish.status = payload.status || "on";
      dish.sort = Number(payload.sort || dish.sort || 1);
      dish.updatedAt = now;
      return;
    }

    draft.dishes.push({
      id: createId("dish"),
      name: payload.name,
      price: Number(payload.price),
      categoryId: payload.categoryId,
      description: payload.description || "",
      imageUrl: "",
      status: payload.status || "on",
      sort: Number(payload.sort || draft.dishes.length + 1),
      isDeleted: false,
      createdBy: draft.currentUserId,
      createdAt: now,
      updatedAt: now
    });
  });
}

function deleteDish(dishId) {
  return withState((draft) => {
    const dish = draft.dishes.find((item) => item.id === dishId);

    if (dish) {
      dish.isDeleted = true;
      dish.updatedAt = formatDateTime();
    }
  });
}

function toggleDishStatus(dishId) {
  return withState((draft) => {
    const dish = draft.dishes.find((item) => item.id === dishId);

    if (dish) {
      dish.status = dish.status === "on" ? "off" : "on";
      dish.updatedAt = formatDateTime();
    }
  });
}

function buildMenuItemsFromDishes(dishes) {
  return dishes
    .filter((item) => !item.isDeleted && item.status === "on")
    .sort(compareSort)
    .map((item) => ({
      dishId: item.id,
      name: item.name,
      price: Number(item.price),
      categoryId: item.categoryId,
      imageUrl: item.imageUrl || "",
      status: item.status,
      sort: item.sort
    }));
}

function getTodayMenu() {
  const today = formatDate();
  const db = getState();
  const menus = db.dailyMenus.filter((item) => item.date === today);

  if (!menus.length) {
    return null;
  }

  return clone(menus.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0]);
}

function ensureTodayMenu() {
  const menu = getTodayMenu();

  if (menu) {
    return menu;
  }

  const db = withState((draft) => {
    const now = formatDateTime();
    draft.dailyMenus.push({
      id: createId("menu"),
      date: formatDate(),
      title: "今日家庭菜单",
      items: buildMenuItemsFromDishes(draft.dishes),
      cutoffTime: "20:00",
      status: "draft",
      shareState: "pending",
      createdAt: now,
      updatedAt: now
    });
  });

  return db.dailyMenus[db.dailyMenus.length - 1];
}

function refreshTodayMenu() {
  const menu = ensureTodayMenu();

  return withState((draft) => {
    const target = draft.dailyMenus.find((item) => item.id === menu.id);

    if (target) {
      target.items = buildMenuItemsFromDishes(draft.dishes);
      target.updatedAt = formatDateTime();
    }
  });
}

function updateTodayMenu(payload) {
  const menu = ensureTodayMenu();

  return withState((draft) => {
    const target = draft.dailyMenus.find((item) => item.id === menu.id);

    if (target) {
      target.title = payload.title || target.title;
      target.cutoffTime = payload.cutoffTime || target.cutoffTime;
      target.updatedAt = formatDateTime();
    }
  });
}

function publishTodayMenu() {
  const menu = ensureTodayMenu();

  return withState((draft) => {
    const target = draft.dailyMenus.find((item) => item.id === menu.id);

    if (target) {
      target.status = "published";
      target.shareState = "pending";
      target.updatedAt = formatDateTime();
    }
  });
}

function markTodayMenuShared() {
  const menu = ensureTodayMenu();

  return withState((draft) => {
    const target = draft.dailyMenus.find((item) => item.id === menu.id);

    if (target) {
      target.shareState = "shared";
      target.updatedAt = formatDateTime();
    }
  });
}

function closeTodayMenu() {
  const menu = ensureTodayMenu();

  return withState((draft) => {
    const target = draft.dailyMenus.find((item) => item.id === menu.id);

    if (target) {
      target.status = "closed";
      target.updatedAt = formatDateTime();
    }
  });
}

function isMenuPastCutoff(menu) {
  if (!menu) {
    return true;
  }

  const now = new Date();
  const cutoff = new Date(`${menu.date}T${menu.cutoffTime}:00`);
  return now.getTime() > cutoff.getTime();
}

function getCartKey() {
  const user = getCurrentUser();
  const today = formatDate();
  return `${CART_PREFIX}:${user.id}:${today}`;
}

function getCart() {
  return clone(getStorageSync(getCartKey()) || []);
}

function saveCart(cartItems) {
  setStorageSync(getCartKey(), cartItems);
  return clone(cartItems);
}

function changeCartItem(dishId, delta) {
  const menu = getTodayMenu();

  if (!menu || !menu.items.length) {
    throw new Error("今日菜单还没有准备好");
  }

  const dish = menu.items.find((item) => item.dishId === dishId);

  if (!dish) {
    throw new Error("当前菜品不存在");
  }

  const cart = getCart();
  const index = cart.findIndex((item) => item.dishId === dishId);

  if (index === -1 && delta > 0) {
    cart.push({
      dishId: dish.dishId,
      name: dish.name,
      price: Number(dish.price),
      quantity: delta
    });
  } else if (index >= 0) {
    cart[index].quantity += delta;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }

  return saveCart(cart);
}

function updateCartItem(dishId, quantity) {
  const cart = getCart();
  const index = cart.findIndex((item) => item.dishId === dishId);

  if (index < 0) {
    return cart;
  }

  if (quantity <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].quantity = quantity;
  }

  return saveCart(cart);
}

function clearCart() {
  return saveCart([]);
}

function getCartSummary() {
  const cart = getCart();
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return {
    count: totalCount,
    amount: toMoney(totalAmount)
  };
}

function submitOrder(payload) {
  const menu = getTodayMenu();

  if (!menu || menu.status !== "published") {
    throw new Error("今日菜单还未发布");
  }

  if (isMenuPastCutoff(menu)) {
    throw new Error("已超过点餐截止时间");
  }

  const cart = getCart();

  if (!cart.length) {
    throw new Error("购物车为空，无法下单");
  }

  const currentUser = getCurrentUser();
  const items = cart.map((item) => ({
    dishId: item.dishId,
    dishName: item.name,
    dishPrice: Number(item.price),
    quantity: item.quantity,
    subtotal: Number((item.price * item.quantity).toFixed(2))
  }));
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const db = withState((draft) => {
    const now = formatDateTime();
    draft.orders.unshift({
      id: createId("order"),
      orderNo: `OD${Date.now()}`,
      dailyMenuId: menu.id,
      userId: currentUser.id,
      familyId: currentUser.familyId,
      items,
      totalAmount: Number(totalAmount.toFixed(2)),
      remark: payload.remark || "",
      status: "submitted",
      createdAt: now,
      updatedAt: now
    });
  });

  clearCart();
  return db.orders[0];
}

function getOrders(scope = "mine") {
  const db = getState();
  const currentUser = getCurrentUser();
  let orders = clone(db.orders);

  if (scope === "mine") {
    orders = orders.filter((item) => item.userId === currentUser.id);
  }

  const usersMap = db.users.reduce((map, item) => {
    map[item.id] = item;
    return map;
  }, {});

  return orders.map((order) => ({
    ...order,
    userName: usersMap[order.userId] ? usersMap[order.userId].nickName : "未知成员"
  }));
}

function getSummary() {
  const menu = getTodayMenu();
  const db = getState();
  const users = db.users;
  const orders = db.orders.filter((item) => !menu || item.dailyMenuId === menu.id);
  const orderedUserIds = [...new Set(orders.filter((item) => item.status === "submitted").map((item) => item.userId))];
  const pendingUsers = users.filter((item) => orderedUserIds.indexOf(item.id) === -1);
  const totalAmount = orders
    .filter((item) => item.status === "submitted")
    .reduce((sum, item) => sum + Number(item.totalAmount), 0);

  const dishMap = {};
  orders.forEach((order) => {
    if (order.status !== "submitted") {
      return;
    }

    order.items.forEach((item) => {
      if (!dishMap[item.dishId]) {
        dishMap[item.dishId] = {
          dishId: item.dishId,
          dishName: item.dishName,
          quantity: 0,
          amount: 0
        };
      }

      dishMap[item.dishId].quantity += item.quantity;
      dishMap[item.dishId].amount += item.subtotal;
    });
  });

  return {
    menu,
    todayOrderCount: orders.filter((item) => item.status === "submitted").length,
    todayAmount: toMoney(totalAmount),
    orderedUsers: users.filter((item) => orderedUserIds.indexOf(item.id) >= 0),
    pendingUsers,
    dishTotals: Object.values(dishMap).sort((a, b) => b.quantity - a.quantity),
    orders: orders.map((order) => {
      const matchedUser = users.find((user) => user.id === order.userId);

      return {
        ...order,
        userName: matchedUser ? matchedUser.nickName : "未知成员"
      };
    })
  };
}

function getStats() {
  const db = getState();
  const today = formatDate();
  const currentMonth = today.slice(0, 7);
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  const weekStartValue = formatDate(weekStart);

  const submittedOrders = db.orders.filter((item) => item.status === "submitted");
  const todayOrders = submittedOrders.filter((item) => item.createdAt.slice(0, 10) === today);
  const weeklyOrders = submittedOrders.filter((item) => item.createdAt.slice(0, 10) >= weekStartValue);
  const monthlyOrders = submittedOrders.filter((item) => item.createdAt.slice(0, 7) === currentMonth);

  const topDishes = {};
  submittedOrders.forEach((order) => {
    order.items.forEach((item) => {
      if (!topDishes[item.dishId]) {
        topDishes[item.dishId] = {
          dishName: item.dishName,
          quantity: 0
        };
      }

      topDishes[item.dishId].quantity += item.quantity;
    });
  });

  return {
    dailyAmount: toMoney(todayOrders.reduce((sum, item) => sum + Number(item.totalAmount), 0)),
    weeklyAmount: toMoney(weeklyOrders.reduce((sum, item) => sum + Number(item.totalAmount), 0)),
    monthlyAmount: toMoney(monthlyOrders.reduce((sum, item) => sum + Number(item.totalAmount), 0)),
    orderCount: submittedOrders.length,
    topDishes: Object.values(topDishes).sort((a, b) => b.quantity - a.quantity).slice(0, 5)
  };
}

module.exports = {
  formatDate,
  toMoney,
  isMenuPastCutoff,
  getCurrentUser,
  switchCurrentUser,
  getUsers,
  getCategories,
  saveCategory,
  deleteCategory,
  getDishes,
  saveDish,
  deleteDish,
  toggleDishStatus,
  getTodayMenu,
  ensureTodayMenu,
  refreshTodayMenu,
  updateTodayMenu,
  publishTodayMenu,
  markTodayMenuShared,
  closeTodayMenu,
  getCart,
  changeCartItem,
  updateCartItem,
  clearCart,
  getCartSummary,
  submitOrder,
  getOrders,
  getSummary,
  getStats
};
