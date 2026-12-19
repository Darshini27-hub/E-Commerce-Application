export const getFieldErrors = (error) => {
  const result = {};
  const list = error.response && error.response.data && error.response.data.errors;
  if (list) {
    list.forEach((e) => {
      result[e.field] = e.message;
    });
  }
  return result;
};

export const formatPrice = (number) => {
  return "₹" + Number(number || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const formatDate = (date) => {
  return new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

export const LOW_STOCK = 5;
