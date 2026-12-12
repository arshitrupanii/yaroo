const friendlyMessages = {
  AUTH_RATE_LIMITED: "Too many tries. Wait a bit.",
  DUPLICATE_VALUE: "Already taken.",
  INVALID_CREDENTIALS: "Wrong email or password.",
  INVALID_EMAIL: "Invalid email.",
  INVALID_ID: "Invalid request.",
  INVALID_JSON: "Try again.",
  INVALID_TOKEN: "Session expired. Sign in again.",
  INVALID_NAME: "Name must be 2-30 chars.",
  INVALID_USERNAME: "Use 3-24 chars: letters, numbers, underscores.",
  MISSING_FIELDS: "Fill in all fields.",
  NETWORK_ERROR: "Connection failed.",
  NOT_FRIENDS: "Add this user as a friend before messaging.",
  PAYLOAD_TOO_LARGE: "That file is too large.",
  RATE_LIMITED: "Slow down a moment.",
  ROUTE_NOT_FOUND: "This action is unavailable.",
  UNAUTHORIZED: "Sign in to continue.",
  ACCOUNT_UNAVAILABLE: "Could not create account.",
  USERNAME_TAKEN: "Username taken. Try another.",
  VALIDATION_ERROR: "Check your details.",
  WEAK_PASSWORD: "Use 8-128 chars, upper/lowercase, and a number.",
};

const authFallbacks = {
  checkAuth: "Could not check session.",
  login: "Sign-in failed.",
  logout: "Sign-out failed.",
  signup: "Sign-up failed.",
  updateProfile: "Profile update failed.",
};

const detailMessages = {
  email: "Invalid email.",
  firstname: "Enter your name.",
  password: "Check your password.",
  profilePicture: "Choose a photo.",
  username: "Invalid username.",
};

const MAX_ERROR_LENGTH = 88;

const compactMessage = (message) => {
  if (!message || typeof message !== "string") return null;

  const firstLine = message.replace(/\s+/g, " ").trim();
  if (!firstLine) return null;

  return firstLine.length > MAX_ERROR_LENGTH
    ? `${firstLine.slice(0, MAX_ERROR_LENGTH - 3)}...`
    : firstLine;
};

const getDetailMessage = (details) => {
  if (!Array.isArray(details)) return null;

  const detail = details.find((item) => detailMessages[item?.field]) || details[0];
  if (!detail) return null;

  return detailMessages[detail.field] || compactMessage(detail.message);
};

export const getApiErrorMessage = (error, fallback = "Something went wrong") => {
  if (!error?.response && error?.message === "Network Error") {
    return friendlyMessages.NETWORK_ERROR;
  }

  const code = error?.response?.data?.code;
  const detailMessage = getDetailMessage(error?.response?.data?.details);
  const serverMessage = compactMessage(error?.response?.data?.message);

  return friendlyMessages[code] || detailMessage || serverMessage || fallback;
};

export const getApiRequestId = (error) => {
  return error?.response?.data?.requestId || error?.response?.headers?.["x-request-id"];
};

export const formatApiError = (error, fallback) => {
  return getApiErrorMessage(error, fallback);
};

export const formatAuthError = (error, action) => {
  return getApiErrorMessage(error, authFallbacks[action] || "Auth failed.");
};

export const formatApiErrorWithRequestId = (error, fallback) => {
  const message = getApiErrorMessage(error, fallback);
  const requestId = getApiRequestId(error);

  return requestId ? `${message} (${requestId})` : message;
};
