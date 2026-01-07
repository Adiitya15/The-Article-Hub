const jwt = require("jsonwebtoken");
const User = require("../models/users");
const { errorResponse, successResponse } = require("../utils/responseHandler");
const userAuth = async (req, res, next) => {
  try {
    // Read token from Authorization header
    const authHeader = req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return errorResponse(res, {
        message: "No token provided",
        statusCode: 401,
      });
    }
    const token = authHeader.replace("Bearer ", "").trim();

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const {id } = decoded;

    // console.log("Checking ID:>",id)
    // console.log("Checking ID:>",decoded)

    // Find the user
    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, {
        message: "User not found",
        statusCode: 401,
      });
    }
    if (user.isDeleted) {
      const error = new Error("Account has been deleted");
      error.statusCode = 403;
      throw error;
    }

     if (user.status === 'inactive') {
      return errorResponse(res, {
        message: "Your account is inactive. Please contact support.",
        statusCode: 403,
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (err) {
    console.error("Auth Error:", err);
    return errorResponse(res, {
      message: "Invalid or expired token",
      statusCode: 401,
      data: err.message,
    });
  }
};

module.exports = userAuth;
