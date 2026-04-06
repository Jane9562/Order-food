exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub submitOrder success",
    data: {
      orderNo: `OD${Date.now()}`
    }
  };
};
