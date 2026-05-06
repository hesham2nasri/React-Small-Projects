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

function normalizeSettings(data) {
  if (!data) return null;

  return {
    id: data.id ?? 1,
    minBookingLength: data.minBookingLength,
    maxBookingLength: data.maxBookingLength,
    maxGuestsPerBooking: data.maxGuestsPerBooking,
    breakfastPrice: data.breakfastPrice,
    createdAt: data.createdAt,
  };
}

export async function getSettings() {
  const response = await fetch(`${API_BASE_URL}/Settings`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse(response, "Settings could not be loaded");
  const settingsObject = Array.isArray(data) ? data[0] : data;

  if (!settingsObject) {
    throw new Error("Settings could not be loaded");
  }

  return normalizeSettings(settingsObject);
}

export async function updateSetting(newSetting) {
  const currentSettings = await getSettings();

  const updatedSettings = {
    minBookingLength:
      newSetting.minBookingLength ?? currentSettings.minBookingLength,
    maxBookingLength:
      newSetting.maxBookingLength ?? currentSettings.maxBookingLength,
    maxGuestsPerBooking:
      newSetting.maxGuestsPerBooking ?? currentSettings.maxGuestsPerBooking,
    breakfastPrice: newSetting.breakfastPrice ?? currentSettings.breakfastPrice,
    createdAt: currentSettings.createdAt,
  };

  const response = await fetch(`${API_BASE_URL}/Settings/1`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(updatedSettings),
  });

  const data = await handleResponse(response, "Settings could not be updated");

  // If backend returns no content, use the object we already sent
  if (!data) {
    return {
      id: 1,
      ...updatedSettings,
    };
  }

  return normalizeSettings(data);
}
