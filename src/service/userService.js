const User = require("../models/users");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/email");

class UserService {
  async getAllUsers(loggedInUserId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const users = await User.aggregate([
      {
        $match: {
          isDeleted: false,
          _id: { $ne: loggedInUserId }
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        $project: {
          password: 0
        }
      }
    ]);

    return users;
  }



  async updateUser({ userId, loggedInUser, updateData }) {
    // 1️ Authorization check
    const isAdmin = loggedInUser.role === "admin";
    const isSelf = loggedInUser._id.toString() === userId;

    if (!isAdmin && !isSelf) {
      const error = new Error("You are not allowed to update this user");
      error.statusCode = 403;
      throw error;
    }

    // 2️ Fields users are allowed to update
    const allowedFields = ["firstName", "lastName", "profileImage"];
    if (isAdmin) {
      allowedFields.push("role"); // admin-only field
    }

    // 3️ Filter updateData
    const filteredData = {};
    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        filteredData[field] = updateData[field];
      }
    });

    // 4️ Update user
    const updatedUser = await User.findByIdAndUpdate(userId, filteredData, {
      new: true,
    }).select("-password");

    if (!updatedUser) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    return updatedUser;
  }

  async createUser({ creator, userData }) {
    const { firstName, lastName, email, role } = userData;

    // 1️ Required field check
    if (!email) {
      const error = new Error("Email is required");
      error.statusCode = 400;
      throw error;
    }

    // 2️ Check existing user
    const existingUser = await User.findOne({ email: email });
    console.log("existing user>>>",existingUser)

    if (existingUser) {
      if (!existingUser.isEmailVerified) {
        const error = new Error("User exists but email not verified.")
        error.statusCode = 400
        throw error;
      }

      const error = new Error("Email already exists");
      error.statusCode = 400;
      throw error;
    }
    
    // 4️ Role enforcement
    let userRole = "user";
    if (creator.role === "admin" && role) {
      userRole = role;
    }

    // 5️ Create user (NO password)
    const user = await User.create({
      firstName,
      lastName,
      email,
      role: userRole,
      //profileImage: "/uploads/profile.avif",
      isEmailVerified: false,
    });

    const payload = {id:user._id}
    const secretKey=process.env.JWT_SECRET

    // 3️ Generate JWT token (30 min)
    const token = jwt.sign(payload,secretKey,{expiresIn:'7d'})

    console.log("token:>>>",token)

    const setupLink = `${process.env.FRONTEND_URL}/setup-password/${token}`;

    // 6️ Send email
    await sendEmail({
      to: email,
      subject: "Set Your Password",
      templateName: "setPassword",
      data: { firstName, link: setupLink },
    });

    // 7️ Return safe response
    return {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    };
  }

  async deleteUser({ userId, loggedInUser }) {
    // 1️ Authorization
    const isAdmin = loggedInUser.role === "admin";
    const isSelf = loggedInUser._id.toString() === userId;

    if (!isAdmin && !isSelf) {
      const error = new Error("You are not allowed to delete this user");
      error.statusCode = 403;
      throw error;
    }

    // 2️ Find user
    const user = await User.findById(userId);

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    // 3️ Prevent double delete
    if (user.isDeleted) {
      const error = new Error("User already deleted");
      error.statusCode = 400;
      throw error;
    }

    // 4️ Soft delete
    user.isDeleted = true;
    user.deletedAt = new Date();
    await user.save();

    // 5️ Return safe response
    return {
      id: user._id,
      name:user.firstName,
      email: user.email,
      role: user.role,
      isDeleted: user.isDeleted,
    };
  }

  async getUserById({ userId, loggedInUser }) {

  // 1️ Authorization
  const isAdmin = loggedInUser.role === "admin";
  const isSelf = loggedInUser._id.toString() === userId;

  if (!isAdmin && !isSelf) {
    const error = new Error("You are not allowed to access this user");
    error.statusCode = 403;
    throw error;
  }

  // 2️ Fetch user (exclude soft-deleted)
  const user = await User.findOne({
    _id: userId,
    isDeleted: { $ne: true },
  }).select("-password");

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
}

async toggleUserStatus(userId, adminId) {
  // Convert both to strings for comparison
  const targetUserId = userId.toString();
  const currentAdminId = adminId.toString();
  
  // Prevent admin from changing their own status
  if (targetUserId === currentAdminId) {
    const error = new Error('You cannot change your own status');
    error.statusCode = 403;
    throw error;
  }
  
  const user = await User.findById(userId);
  
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  
  // Toggle the status
  user.status = user.status === 'active' ? 'inactive' : 'active';
  await user.save();
  
  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;
  
  return userObject;
}
}

module.exports = UserService;
