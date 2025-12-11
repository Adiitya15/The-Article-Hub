function normalizeArray(data) {
  if (Array.isArray(data)) return data
  if (data == null) return []
  return [data]
}

function successResponse(res, { message = "Success",  statusCode = 200 , data = [] } = {}) {
  return res.status(statusCode).json({
    status: true,
    message,
    statusCode,
    data: normalizeArray(data),
  })
}

function errorResponse(res, { message = "Something went wrong", statusCode = 500, data = [] } = {}) {
  return res.status(statusCode).json({
    status: false,
    message,
    statusCode,
    data: normalizeArray(data),
  })
}

module.exports = { successResponse, errorResponse }