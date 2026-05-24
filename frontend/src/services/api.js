/**
 * API service to communicate with the FastAPI backend.
 * Provides custom URL setting to support ngrok tunnels easily.
 */
let apiBaseUrl = 'http://localhost:8000';

export const setApiBaseUrl = (url) => {
  if (!url) return;
  // Strip trailing slash if present
  apiBaseUrl = url.endsWith('/') ? url.slice(0, -1) : url;
};

export const getApiBaseUrl = () => {
  return apiBaseUrl;
};

export const sendChatMessage = async (message, sessionId) => {
  const url = `${apiBaseUrl}/chat`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        session_id: sessionId
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Chat Error:', error);
    throw new Error(error.message || 'Failed to connect to the assistant backend. Is the server running?');
  }
};

export const checkBackendHealth = async () => {
  const url = `${apiBaseUrl}/health`;
  try {
    const response = await fetch(url, {
      method: 'GET',
    });
    if (!response.ok) return false;
    const data = await response.json();
    return data.status === 'healthy';
  } catch (error) {
    return false;
  }
};
