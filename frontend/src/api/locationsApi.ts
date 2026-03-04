import type { LocationDTO } from '../types/customer';
import { API_BASE_URL, assertResponseIsOk, authHeader, withJson } from './http';

export const getLocations = async (): Promise<LocationDTO[]> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/locations`, {
    headers: {
      ...authHeader()
    }
  });
  await assertResponseIsOk(response);
  return response.json();
};

export const createLocation = async (name: string) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/locations`, {
    ...withJson({ name }, true)
  });
  await assertResponseIsOk(response);
};

export const updateLocation = async (id: number, name: string) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/locations/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader()
    },
    body: JSON.stringify({ name })
  });
  await assertResponseIsOk(response);
};

export const deleteLocation = async (id: number, reassignTo?: number) => {
  const query = reassignTo ? `?reassignTo=${reassignTo}` : '';
  const response = await fetch(`${API_BASE_URL}/api/v1/locations/${id}${query}`, {
    method: 'DELETE',
    headers: {
      ...authHeader()
    }
  });
  await assertResponseIsOk(response);
};
