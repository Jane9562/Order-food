exports.main = async (event, context) => {
  return {
    code: 0,
    message: "stub getStats success",
    data: {
      dailyAmount: "0.00",
      weeklyAmount: "0.00",
      monthlyAmount: "0.00",
      orderCount: 0,
      topDishes: []
    }
  };
};
