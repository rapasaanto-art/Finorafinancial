// Format currency IDR
function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(amount)
}

// Date helpers
function startOfMonth(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`
}

function endOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split('T')[0]
}

function daysAgo(n) {
  return new Date(Date.now() - n * 86400000).toISOString().split('T')[0]
}

// Paginate helper
function paginate(query, page = 1, limit = 20) {
  const offset = (page - 1) * limit
  return query.range(offset, offset + limit - 1)
}

// Async handler wrapper
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

// Success response
function success(res, data, status = 200) {
  return res.status(status).json({ success: true, ...data })
}

// Error response
function error(res, message, status = 400) {
  return res.status(status).json({ success: false, message })
}

module.exports = { formatCurrency, startOfMonth, endOfMonth, daysAgo, paginate, asyncHandler, success, error }
