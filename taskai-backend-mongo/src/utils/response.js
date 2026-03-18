// ============================================================
// src/utils/response.js
// Standardised API response helpers.
//
// All API responses follow the same structure:
//   Success: { success: true,  data: {...},  message: "..." }
//   Error:   { success: false, error: "...", details: [...] }
//
// Usage in controllers:
//   const { ok, created, notFound, serverError } = require('../utils/response')
//   ok(res, { tasks }, 'Tasks fetched')
//   notFound(res, 'Task not found')
// ============================================================

// 200 OK
function ok(res, data = {}, message = 'Success') {
  return res.status(200).json({ success: true, ...data, message })
}

// 201 Created
function created(res, data = {}, message = 'Created successfully') {
  return res.status(201).json({ success: true, ...data, message })
}

// 400 Bad Request
function badRequest(res, message = 'Bad request') {
  return res.status(400).json({ success: false, error: message })
}

// 401 Unauthorized
function unauthorized(res, message = 'Unauthorized. Please log in.') {
  return res.status(401).json({ success: false, error: message })
}

// 403 Forbidden
function forbidden(res, message = 'You do not have permission to do this.') {
  return res.status(403).json({ success: false, error: message })
}

// 404 Not Found
function notFound(res, message = 'Resource not found') {
  return res.status(404).json({ success: false, error: message })
}

// 409 Conflict (e.g. duplicate email)
function conflict(res, message = 'Resource already exists') {
  return res.status(409).json({ success: false, error: message })
}

// 422 Unprocessable Entity (validation errors)
function validationError(res, details = []) {
  return res.status(422).json({
    success: false,
    error:   'Validation failed',
    details,
  })
}

// 500 Internal Server Error
function serverError(res, message = 'Internal server error', err = null) {
  if (err) console.error('Server error:', err)
  return res.status(500).json({ success: false, error: message })
}

module.exports = { ok, created, badRequest, unauthorized, forbidden, notFound, conflict, validationError, serverError }
