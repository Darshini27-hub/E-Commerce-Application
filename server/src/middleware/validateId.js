const mongoose = require('mongoose');

const validateId = (paramName = 'id') => {
  return (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[paramName])) {
      return res.status(400).json({success: false, message: 'Invalid id'});
    }
    next();
  };
};

module.exports = validateId;
