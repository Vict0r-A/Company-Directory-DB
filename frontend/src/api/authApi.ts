import { API_BASE_URL, assertResponseIsOk, withJson } from './http';

export const login = async (payload: { username: string; password: string }) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, withJson(payload));
  await assertResponseIsOk(response);

  const responseBody = await response.json();
  return {
    token: response.headers.get('Authorization') ?? responseBody.token
  };
};

export const forgotPassword = async (email: string) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password`, withJson({ email }));
  await assertResponseIsOk(response);
};

export const resetPassword = async (token: string, newPassword: string) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, withJson({ token, newPassword }));
  await assertResponseIsOk(response);
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/change-password`, {
    ...withJson({ currentPassword, newPassword }, true)
  });
  await assertResponseIsOk(response);
};
