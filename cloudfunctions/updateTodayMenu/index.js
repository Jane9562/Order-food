exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub updateTodayMenu success",
    data: {
      success: true,
      action: event.action || "update",
      payload: event.payload || {}
    }
  };
};
