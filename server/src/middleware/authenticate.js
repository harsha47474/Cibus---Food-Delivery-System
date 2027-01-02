import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/token.js";

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required. Missing Bearer token.");
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new ApiError(401, "Invalid or expired access token.");
    }

    const user = await User.findById(decoded.userId).select(
      "_id name email phone role isActive"
    );

    if (!user) {
      throw new ApiError(401, "User no longer exists.");
    }

    if (!user.isActive) {
      throw new ApiError(403, "Account is suspended.");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
