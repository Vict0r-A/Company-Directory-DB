export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

export const authHeader = (): Record<string, string> => {
  const accessToken = localStorage.getItem('access_token');
  if (!accessToken) {
    return {};
  }
  return { Authorization: `Bearer ${accessToken}` };
};

const readErrorMessage = async (response: Response) => {
  try {
    const responseBody = await response.json();
    return responseBody.message ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
};

export const assertResponseIsOk = async (response: Response) => {
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
};

export const withJson = (body: unknown, authenticated = false) => ({
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...(authenticated ? authHeader() : {})
  },
  body: JSON.stringify(body)
});
