exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub saveCategory success",
    data: {
      success: true,
      payload: event || {}
    }
  };
};
