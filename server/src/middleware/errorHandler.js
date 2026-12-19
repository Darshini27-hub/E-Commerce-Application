const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found: " + req.originalUrl });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = err.message || "Something went wrong";
  let errors;
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid " + err.path;
  } 
  else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "value";
    message = field + " already exists";
  } 
  else if (err.name === "ValidationError") {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    message = errors[0].message;
  } 
  else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } 
  else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  }
  if (statusCode === 500) {
    console.log(err);
    if (process.env.NODE_ENV === "production") 
      message = "Something went wrong on the server";
  }
  const body = { success: false, message };
  if (errors) body.errors = errors;
  res.status(statusCode).json(body);
};

module.exports = { notFound, errorHandler };