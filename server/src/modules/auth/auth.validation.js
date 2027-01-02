import { ApiError } from "../../utils/ApiError.js";

const ALLOWED_PUBLIC_ROLES = ["CUSTOMER", "OWNER", "DELIVERY"];

export const validateSignupInput = ({ name, email, phone, password, role }) => {
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    throw new ApiError(400, "Name must be at least 2 characters");
  }
  if (!email || typeof email !== "string" || !email.includes("@")) {
    throw new ApiError(400, "Valid email is required");
  }
  if (!phone || typeof phone !== "string" || phone.trim().length < 10) {
    throw new ApiError(400, "Phone number must be at least 10 digits");
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const normalizedRole = (role || "CUSTOMER").toUpperCase();
  if (!ALLOWED_PUBLIC_ROLES.includes(normalizedRole)) {
    throw new ApiError(
      403,
      "Invalid role. Allowed roles: CUSTOMER, OWNER, DELIVERY"
    );
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    password,
    role: normalizedRole,
  };
};

export const validateLoginInput = ({ email, password }) => {
  if (!email || typeof email !== "string" || !email.includes("@")) {
    throw new ApiError(400, "Valid email is required");
  }
  if (!password || typeof password !== "string") {
    throw new ApiError(400, "Password is required");
  }
  return {
    email: email.trim().toLowerCase(),
    password,
  };
};

export const validateGoogleAuthInput = ({ idToken, phone, role }) => {
  if (!idToken || typeof idToken !== "string") {
    throw new ApiError(400, "Firebase ID token is required");
  }

  const normalizedRole = (role || "CUSTOMER").toUpperCase();
  if (!ALLOWED_PUBLIC_ROLES.includes(normalizedRole)) {
    throw new ApiError(
      403,
      "Invalid role. Allowed roles: CUSTOMER, OWNER, DELIVERY"
    );
  }

  return {
    idToken,
    phone: typeof phone === "string" ? phone.trim() : "",
    role: normalizedRole,
  };
};
