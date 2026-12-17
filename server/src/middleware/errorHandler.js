const ApiError = require('../utils/ApiError');
const env = require('../config/env');

// Converts known library errors into ApiErrors; everything else becomes a generic 500.
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return ApiError.validation(details);
  }
  if (err.name === 'CastError') {
    return ApiError.badRequest(`Invalid value for ${err.path}`);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Field';
    return ApiError.conflict(`${field} already exists`);
  }
  if (err.type === 'entity.parse.failed') {
    return ApiError.badRequest('Malformed JSON in request body');
  }
  if (err.type === 'entity.too.large') {
    return new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }

  if (!env.isTest) console.error(err);
  return new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong');
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const error = normalizeError(err);
  const body = { success: false, error: { code: error.code, message: error.message } };
  if (error.details) body.error.details = error.details;
  res.status(error.statusCode).json(body);
}

module.exports = errorHandler;
