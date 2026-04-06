exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub deleteCategory success",
    data: {
      success: true,
      categoryId: event.categoryId || ""
    }
  };
};
