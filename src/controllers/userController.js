const UserService = require("../service/userService");
const { successResponse, errorResponse } = require("../utils/responseHandler");

const userService = new UserService();

class UserController {
 async getAllUsers(req, res) {
  try {
    const loggedInUserId = req.user._id;

    // 1️⃣ Read pagination from query
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    // 2️⃣ Fetch paginated users
    const users = await userService.getAllUsers(
      loggedInUserId,
      page,
      limit
    );

    // 3️⃣ Send response
    return successResponse(res, {
      message: "Users fetched successfully",
      statusCode: 200,
      data: users,
    });

  } catch (error) {
    console.log("ERROR in getAllUsers controller:", error);

    return errorResponse(res, {
      message: error.message || "Failed to fetch users",
      statusCode: error.statusCode || 500,
      data: [],
    });
  }
}


  async updateUser(req, res) {
    const { id: userId } = req.params;
    const loggedInUser = req.user;

    const updateData = { ...req.body };

    // 👇 include uploaded image
    if (req.file) {
      updateData.profileImage = `/uploads/${req.file.filename}`;
    }


    const updatedUser = await userService.updateUser({
      userId,
      loggedInUser,
      updateData,
    });

    return successResponse(res, {
      message: "User updated successfully",
      statusCode: 200,
      data: updatedUser,
    });
  }
  catch(error) {
    return errorResponse(res, {
      message: error.message || "Failed to update user",
      statusCode: error.statusCode || 500,
      data: [],
    });
  }

  async createUser(req, res) {
    try {
      const loggedInUser = req.user; // from authMiddleware
      const userData = req.body;

      const result = await userService.createUser({
        creator: loggedInUser,
        userData,
      });

      return successResponse(res, {
        message: "Please check email to set password.",
        statusCode: 201,
        data: result,
      });
    } catch (error) {
      return errorResponse(res, {
        message: error.message || "Failed to create user",
        statusCode: error.statusCode || 500,
        data: [],
      });
    }
  }

  async deleteUser(req, res) {
    try {
      const { id: userId } = req.params;
      const loggedInUser = req.user;

      const deletedUser = await userService.deleteUser({
        userId,
        loggedInUser,
      });

      return successResponse(res, {
        message: "User deleted successfully",
        statusCode: 200,
        data: deletedUser,
      });
    } catch (error) {
      return errorResponse(res, {
        message: error.message || "Failed to delete user",
        statusCode: error.statusCode || 500,
        data: [],
      });
    }
  }

  async getUserById(req, res) {
  try {
    const { id: userId } = req.params;
    const loggedInUser = req.user;

    const user = await userService.getUserById({
      userId,
      loggedInUser,
    });

    return successResponse(res, {
      message: "User fetched successfully",
      statusCode: 200,
      data: user,
    });

  } catch (error) {
    return errorResponse(res, {
      message: error.message || "Failed to fetch user",
      statusCode: error.statusCode || 500,
      data: [],
    });
  }
}

async toggleUserStatus(req, res) {
  try {
    const { id } = req.params;
    const adminId = req.user._id.toString();
    
    // Compare properly - both should be strings
    const targetUserId = id.toString();
    
    const result = await userService.toggleUserStatus(targetUserId, adminId);
    return successResponse(res, {
      message: `User status changed to ${result.status} successfully`,
      statusCode: 200,
      data: result,
    });
  } catch (error) {
    return errorResponse(res, {
      message: error.message,
      statusCode: error.statusCode || 500,
      data: [],
    });
  }
}
}

module.exports = UserController;
