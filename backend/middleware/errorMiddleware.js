import { ready } from '../config/db.js';
import { errorResponse } from '../utils/apiResponse.js';

export const notFound = (req, res) => errorResponse(res, 404, 'Route not found');

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (!ready()) return errorResponse(res, 503, 'Service unavailable');
  if (err.code === 'LIMIT_FILE_SIZE') return errorResponse(res, 413, 'File exceeds 10 MB');
  if (['MulterError', 'ValidationError', 'CastError'].includes(err.name) || err.status === 400) {
    return errorResponse(res, 400, 'Invalid request or upload');
  }
  console.error('Request failed', err.name);
  return errorResponse(res, 500, 'Request failed');
}
