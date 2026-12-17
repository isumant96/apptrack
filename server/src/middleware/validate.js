const ApiError = require('../utils/ApiError');

/**
 * Validates req[source] against a Joi schema.
 * Unknown keys are stripped, so clients cannot set fields like `user` or `statusHistory`.
 * Validated query params are placed on req.validatedQuery (req.query stays untouched).
 */
const validate = (schema, source = 'body') => (req, _res, next) => {
  const { value, error } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    const details = error.details.map((d) => ({
      field: d.path.join('.') || source,
      message: d.message.replace(/"/g, ''),
    }));
    return next(ApiError.validation(details));
  }

  if (source === 'query') req.validatedQuery = value;
  else req[source] = value;
  return next();
};

module.exports = validate;
