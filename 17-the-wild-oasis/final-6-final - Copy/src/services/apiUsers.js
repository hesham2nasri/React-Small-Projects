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

function normalizeUser(user) {
  if (!user) return null;

  return {
    id: user.userId,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    avatar: user.avatar || "",
  };
}

export async function getUsers() {
  const response = await fetch(`${API_BASE_URL}/Users`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse(response, "Users could not be loaded");
  return Array.isArray(data) ? data.map(normalizeUser) : [];
}

export async function getUser(id) {
  const response = await fetch(`${API_BASE_URL}/Users/${id}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse(response, "User could not be loaded");
  return normalizeUser(data);
}

export async function createUser(newUser) {
  const response = await fetch(`${API_BASE_URL}/Users`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      fullName: newUser.fullName,
      email: newUser.email,
      password: newUser.password,
      role: newUser.role,
      avatar: newUser.avatar || "",
    }),
  });

  const data = await handleResponse(response, "User could not be created");
  return normalizeUser(data);
}

export async function updateUser({ id, userData }) {
  const response = await fetch(`${API_BASE_URL}/Users/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      fullName: userData.fullName,
      email: userData.email,
      role: userData.role,
      avatar: userData.avatar || "",
    }),
  });

  const data = await handleResponse(response, "User could not be updated");

  if (!data) {
    return {
      id,
      fullName: userData.fullName,
      email: userData.email,
      role: userData.role,
      avatar: userData.avatar || "",
    };
  }

  return normalizeUser(data);
}

export async function deleteUser(id) {
  const response = await fetch(`${API_BASE_URL}/Users/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  await handleResponse(response, "User could not be deleted");
  return id;
}
