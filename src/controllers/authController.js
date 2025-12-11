// src/controllers/authController.js
//const AuthValidation = require('../validations/authValidation')
const AuthService = require("../service/authService");
const authService = new AuthService();
const { successResponse, errorResponse } = require("../utils/responseHandler");

class AuthController {
  async register(req, res) {
    try {
      const { firstName, lastName, email } = req.body;

      // pass data to service
      const result = await authService.register({
        firstName,
        lastName,
        email,
      });

      return successResponse(res, {
        message: "User registered succesfully",
        statusCode: 201,
        data: result,
      });
    } catch (err) {
      console.error("Register error:", err);
      return errorResponse(res, {
        message: err.message,
        statusCode: err.statusCode,
        data: [],
      });
    }
  }

  async setupPassword(req, res) {
    try {
      const token = req.params.token;
      console.log(token);
      const { password, confirmPassword } = req.body;
      //confirm password
      if (password !== confirmPassword) {
        return errorResponse(res, {
          message: "Password do not match",
          statusCode: 400,
          data: [],
        });
      }
      const result = await authService.setupPassword({ token, password });
      return successResponse(res, {
        message: "Password set succesfully",
        statusCode: 201,
        data: result,
      });
    } catch (err) {
      console.error("Register error:", err);
      return errorResponse(res, {
        message: err.message,
        statusCode: err.statusCode,
        data: [],
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.login({ email, password });
      return successResponse(res, {
        message: "Login succesful",
        statusCode: 201,
        data: result,
      });
    } catch (error) {
      return errorResponse(res, {
        message: error.message,
        statusCode: error.statusCode,
        data: [],
      });
    }
  }
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      const result = await authService.forgotPassword({ email });

      if (!result?.sent) {
        return errorResponse(res, {
          message: "User does not exist.",
          statusCode: 404,
        });
      }

      // User found, email sent
      return successResponse(res, {
        success: true,
        message: "Email link has been sent.",
        statusCode: 200,
        data: {},
      });
    } catch (err) {
      console.error("Forgot password error:", err);

      return errorResponse(res, {
        message: "Something went wrong while sending reset email.",
        statusCode: 500,
        error: err.message,
      });
    }
  }
  async resetPassword(req, res) {
    try {
      const token = req.params.token;
      const { password, confirmPassword } = req.body;
      if (password !== confirmPassword) {
        return errorResponse(res, {
          message: "Password do not match",
          statusCode: 400,
          data: [],
        });
      }
      const result = await authService.resetPassword({ token, password });
      return successResponse(res, {
        message: "Password reset successful",
        statusCode: 200,
        data: result,
      });
    } catch (err) {
      console.error("Reset password error:", err);
      return errorResponse(res, {
        message: err.message,
        statusCode: err.statusCode,
        data: [],
      });
    }
  }
}
module.exports = AuthController;
