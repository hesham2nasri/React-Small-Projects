const API_BASE_URL = "https://localhost:53023/api";

function getToken() {
  return localStorage.getItem("token");
}

function getAuthHeaders() {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(response, fallbackMessage) {
  if (!response.ok) {
    let message = fallbackMessage;

    try {
      const err = await response.json();
      message = err.message || fallbackMessage;
    } catch {}

    throw new Error(message);
  }

  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  return JSON.parse(text);
}

function normalizeUser(data) {
  if (!data) return null;

  return {
    id: data.userId,
    email: data.email,
    role: "authenticated",
    appRole: data.role,
    user_metadata: {
      fullName: data.fullName || "",
      avatar: data.avatar || "",
    },
  };
}

export async function login({ email, password }) {
  const response = await fetch(`${API_BASE_URL}/Auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await handleResponse(response, "Login failed");

  localStorage.setItem("token", data.token);

  const user = normalizeUser(data);

  return {
    token: data.token,
    user,
  };
}

export async function signup({
  fullName,
  email,
  password,
  role = "Admin",
  avatar = "",
}) {
  const response = await fetch(`${API_BASE_URL}/Auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fullName,
      email,
      password,
      role,
      avatar,
    }),
  });

  const data = await handleResponse(response, "Signup failed");

  if (data?.token) {
    localStorage.setItem("token", data.token);

    const user = normalizeUser(data);

    return {
      token: data.token,
      user,
    };
  }

  return data;
}

export async function getCurrentUser() {
  const token = getToken();
  if (!token) return null;

  const response = await fetch(`${API_BASE_URL}/Auth/me`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse(response, "User could not be loaded");
  return normalizeUser(data);
}

export async function updateCurrentUser({ fullName, avatar } = {}) {
  const response = await fetch(`${API_BASE_URL}/Auth/profile`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      fullName,
      avatar: avatar || "",
    }),
  });

  const data = await handleResponse(
    response,
    "User account could not be updated",
  );
  const user = normalizeUser(data);

  localStorage.setItem("user", JSON.stringify(user));

  return { user };
}

export async function updateCurrentUserPassword({
  currentPassword,
  newPassword,
}) {
  const response = await fetch(`${API_BASE_URL}/Auth/change-password`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      currentPassword,
      newPassword,
    }),
  });

  return handleResponse(response, "Password could not be updated");
}

export async function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
