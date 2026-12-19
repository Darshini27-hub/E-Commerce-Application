const getError = (error) => {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  return "Cannot connect to the server. Please try again";
};

export default getError;
