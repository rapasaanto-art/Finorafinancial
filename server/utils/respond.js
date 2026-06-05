/**
 * Standardized API response helpers
 * All responses follow: { success, data?, message?, error? }
 */

const respond = {
  ok: (res, data = {}, message = 'OK', status = 200) =>
    res.status(status).json({ success: true, message, ...data }),

  created: (res, data = {}, message = 'Created') =>
    res.status(201).json({ success: true, message, ...data }),

  error: (res, message = 'Something went wrong', status = 400, details = null) =>
    res.status(status).json({
      success: false,
      message,
      ...(details && process.env.NODE_ENV !== 'production' ? { details } : {}),
    }),

  notFound: (res, message = 'Resource not found') =>
    res.status(404).json({ success: false, message }),

  unauthorized: (res, message = 'Unauthorized') =>
    res.status(401).json({ success: false, message }),

  forbidden: (res, message = 'Forbidden') =>
    res.status(403).json({ success: false, message }),

  validationError: (res, errors) =>
    res.status(422).json({ success: false, message: 'Validation failed', errors }),
}

module.exports = respond
