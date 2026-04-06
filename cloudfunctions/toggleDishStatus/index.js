exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub toggleDishStatus success",
    data: {
      success: true,
      dishId: event.dishId || ""
    }
  };
};
