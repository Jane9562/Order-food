exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub deleteDish success",
    data: {
      success: true,
      dishId: event.dishId || ""
    }
  };
};
