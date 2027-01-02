import { ApiResponse } from "../../utils/ApiResponse.js";
import { setRefreshCookie, clearRefreshCookie } from "../../utils/token.js";
import {
  validateSignupInput,
  validateLoginInput,
  validateGoogleAuthInput,
} from "./auth.validation.js";
import {
  registerUser,
  loginUser,
  refreshSession,
  logoutUser,
  authenticateWithGoogle,
} from "./auth.service.js";

export const signup = async (req, res, next) => {
  try {
    const validated = validateSignupInput(req.body);
    const user = await registerUser(validated);

    res
      .status(201)
      .json(new ApiResponse(201, { user }, "User registered successfully"));
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const validated = validateLoginInput(req.body);
    const { user, accessToken, refreshToken } = await loginUser(validated);

    setRefreshCookie(res, refreshToken);

    res
      .status(200)
      .json(
        new ApiResponse(200, { user, accessToken }, "Logged in successfully")
      );
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;
    const { user, accessToken, refreshToken } = await refreshSession(
      rawRefreshToken
    );

    setRefreshCookie(res, refreshToken);

    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { user, accessToken },
          "Token refreshed successfully"
        )
      );
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken;
    await logoutUser(rawRefreshToken);
    clearRefreshCookie(res);

    res
      .status(200)
      .json(new ApiResponse(200, null, "Logged out successfully"));
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async (req, res, next) => {
  try {
    const validated = validateGoogleAuthInput(req.body);
    const { user, accessToken, refreshToken, isNew } =
      await authenticateWithGoogle(validated);

    setRefreshCookie(res, refreshToken);

    const statusCode = isNew ? 201 : 200;
    const message = isNew
      ? "Google account registered successfully"
      : "Google login successful";

    res
      .status(statusCode)
      .json(new ApiResponse(statusCode, { user, accessToken }, message));
  } catch (error) {
    next(error);
  }
};

export const getMe = (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, { user: req.user }, "Authenticated user"));
};
