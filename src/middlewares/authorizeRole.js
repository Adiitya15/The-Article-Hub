const { errorResponse } = require('../utils/responseHandler');

const authorizeRole = (roles = []) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return errorResponse(res, {
          message: "User not authenticated",
          statusCode: 401,
          data: [],
        });
      }
  
      if (!roles.includes(req.user.role)) {
        return errorResponse(res, {
          message: "You don't have permission to access this resource",
          statusCode: 403,
          data: [{ requiredRoles: roles, userRole: req.user.role }],
        });
      }

      next();
    } catch (err) {
      return errorResponse(res, {
        message: "Authorization error",
        statusCode: 500,
        data: [err.message],
      });
    }
  };
};

module.exports = authorizeRole;
