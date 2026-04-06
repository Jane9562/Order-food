exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub getDailySummary success",
    data: {
      todayOrderCount: 0,
      todayAmount: 0,
      dishTotals: []
    }
  };
};
