const ApiError = require('../utils/ApiError');

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

const validateObjectId = (param = 'id') => (req, _res, next) => {
  if (!OBJECT_ID_REGEX.test(req.params[param])) {
    return next(ApiError.badRequest(`Invalid ${param} format`));
  }
  return next();
};

module.exports = validateObjectId;
