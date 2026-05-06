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

function normalizeCabin(cabin) {
  if (!cabin) return null;

  return {
    id: cabin.cabinId ?? cabin.id,
    name: cabin.name,
    maxCapacity: cabin.maxCapacity,
    discount: cabin.discount,
    regularPrice: cabin.regularPrice,
    description: cabin.description,
    image: cabin.image,
    createdAt: cabin.createdAt,
  };
}

export async function getCabins() {
  const response = await fetch(`${API_BASE_URL}/Cabins`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse(response, "Cabins could not be loaded");
  return Array.isArray(data) ? data.map(normalizeCabin) : [];
}

export async function getCabin(id) {
  const response = await fetch(`${API_BASE_URL}/Cabins/${id}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse(response, "Cabin could not be loaded");
  return normalizeCabin(data);
}

export async function createEditCabin(newCabin, id) {
  const cabinData = {
    name: newCabin.name,
    maxCapacity: Number(newCabin.maxCapacity),
    discount: Number(newCabin.discount),
    regularPrice: Number(newCabin.regularPrice),
    description: newCabin.description,
    image: typeof newCabin.image === "string" ? newCabin.image : "",
  };

  const isEditSession = Boolean(id);

  const response = await fetch(
    isEditSession ? `${API_BASE_URL}/Cabins/${id}` : `${API_BASE_URL}/Cabins`,
    {
      method: isEditSession ? "PUT" : "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(cabinData),
    },
  );

  const data = await handleResponse(
    response,
    `Cabin could not be ${isEditSession ? "updated" : "created"}`,
  );

  if (!data) {
    return {
      id,
      ...cabinData,
      createdAt: newCabin.createdAt ?? null,
    };
  }

  return normalizeCabin(data);
}

export async function deleteCabin(id) {
  const response = await fetch(`${API_BASE_URL}/Cabins/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  await handleResponse(response, "Cabin could not be deleted");
  return id;
}
