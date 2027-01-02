import bcrypt from "bcryptjs";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from "../../utils/token.js";
import { verifyFirebaseIdToken } from "../../config/firebaseAdmin.js";


// function to return the user object without passwordHash and refreshTokenHash
const sanitizeUser = (userDoc) => {
  const user = userDoc.toObject();
  delete user.passwordHash;
  delete user.refreshTokenHash;
  return user;
};


// issueing access and refresh tokens
const issueSessionTokens = async (userDoc) => {
  const accessToken = signAccessToken({
    userId: userDoc._id.toString(),
    role: userDoc.role,
  });
  const refreshToken = signRefreshToken({
    userId: userDoc._id.toString(),
  });

  userDoc.refreshTokenHash = hashToken(refreshToken);
  await userDoc.save();

  return {
    user: sanitizeUser(userDoc),
    accessToken,
    refreshToken,
  };
};


// register the users
export const registerUser = async ({ name, email, phone, password, role }) => {
  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw new ApiError(409, "An account with this email already exists");
    }
    throw new ApiError(409, "An account with this phone number already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role,
    authProvider: "LOCAL",
  });

  return sanitizeUser(user);
};


// login user and create session tokens
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !user.passwordHash) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Account is suspended. Please contact support.");
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  return issueSessionTokens(user);
};


// refresh session afrer access token expiry
export const refreshSession = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decoded.userId).select("+refreshTokenHash");
  if (!user || !user.isActive) {
    throw new ApiError(401, "User session not found or inactive");
  }

  const incomingHash = hashToken(rawRefreshToken);
  if (!user.refreshTokenHash || user.refreshTokenHash !== incomingHash) {
    // Possible token reuse or revoked session: invalidate stored hash
    user.refreshTokenHash = null;
    await user.save();
    throw new ApiError(401, "Refresh token has been revoked or reused");
  }

  return issueSessionTokens(user);
};



export const logoutUser = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;

  try {
    const decoded = verifyRefreshToken(rawRefreshToken);
    await User.findByIdAndUpdate(decoded.userId, { refreshTokenHash: null });
  } catch {
    // Even if token is expired/invalid, cookie will still be cleared
  }
};



export const authenticateWithGoogle = async ({ idToken, phone, role }) => {
  let decodedToken;
  try {
    decodedToken = await verifyFirebaseIdToken(idToken);
  } catch {
    throw new ApiError(401, "Invalid or expired Firebase ID token");
  }

  const email = decodedToken.email?.toLowerCase();
  const name = decodedToken.name || "Cibus User";

  if (!email) {
    throw new ApiError(400, "Google account must have a verified email");
  }

  let user = await User.findOne({ email });
  let isNew = false;

  if (user) {
    if (!user.isActive) {
      throw new ApiError(403, "Account is suspended. Please contact support.");
    }
  } else {
    if (!phone || phone.length < 10) {
      throw new ApiError(400, "Phone number is required for new Google accounts");
    }

    const existingByPhone = await User.findOne({ phone });
    if (existingByPhone) {
      throw new ApiError(409, "An account with this phone number already exists");
    }

    user = await User.create({
      name,
      email,
      phone,
      role,
      authProvider: "GOOGLE",
      isEmailVerified: true,
      avatar: decodedToken.picture || "",
    });
    isNew = true;
  }

  const session = await issueSessionTokens(user);
  return { ...session, isNew };
};
