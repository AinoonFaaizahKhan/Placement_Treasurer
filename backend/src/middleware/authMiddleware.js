// src/middleware/authMiddleware.js

import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import { query } from "../utils/db.js";

/**
 * 🔐 Protect Routes (Authentication Middleware)
 */
export const protect = catchAsync(async (req, res, next) => {
  let token;

  // 1️⃣ Extract token
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return next(
      new AppError(
        "You are not logged in. Please log in to get access.",
        401
      )
    );
  }

  let decoded;

  // 2️⃣ Verify JWT
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(
      new AppError("Invalid or expired token. Please log in again.", 401)
    );
  }

  // 3️⃣ Check if user still exists
  const users = await query(
    `SELECT 
      u.user_id,
      u.full_name,
      u.email,
      u.role,
      u.is_blacklisted
     FROM users u
     WHERE u.user_id = ?`,
    [decoded.id]
  );

  if (!users.length) {
    return next(new AppError("User no longer exists.", 401));
  }

  const user = users[0];

  // 4️⃣ Check if user is blacklisted
  if (user.is_blacklisted) {
    return next(
      new AppError("Your account has been suspended. Contact admin.", 403)
    );
  }

  // 5️⃣ Attach user to request
  req.user = user;

  next();
});
/**
 * 🔐 Role-Based Access Control
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    // Check if user exists (should already be set by protect)
    if (!req.user) {
      return next(new AppError("User not authenticated.", 401));
    }

    // Check if user's role is allowed
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action.", 403)
      );
    }

    next();
  };
};
export default protect;