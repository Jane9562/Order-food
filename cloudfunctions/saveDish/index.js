exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub saveDish success",
    data: {
      success: true,
      payload: event || {}
    }
  };
};
