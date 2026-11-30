const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

export async function apiRequest(path, { token, method = "GET", body, apiKey } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (apiKey) headers["x-api-key"] = apiKey;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error(`Cannot reach API Pulse backend at ${API_BASE}. Is the backend running?`);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

export { API_BASE };