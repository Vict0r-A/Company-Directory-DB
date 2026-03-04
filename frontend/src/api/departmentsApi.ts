import type { DepartmentDTO } from '../types/customer';
import { API_BASE_URL, assertResponseIsOk, authHeader, withJson } from './http';

export const getDepartments = async (): Promise<DepartmentDTO[]> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/departments`, {
    headers: {
      ...authHeader()
    }
  });
  await assertResponseIsOk(response);
  return response.json();
};

export const createDepartment = async (name: string) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/departments`, {
    ...withJson({ name }, true)
  });
  await assertResponseIsOk(response);
};

export const updateDepartment = async (id: number, name: string) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/departments/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader()
    },
    body: JSON.stringify({ name })
  });
  await assertResponseIsOk(response);
};

export const deleteDepartment = async (id: number, reassignTo?: number) => {
  const query = reassignTo ? `?reassignTo=${reassignTo}` : '';
  const response = await fetch(`${API_BASE_URL}/api/v1/departments/${id}${query}`, {
    method: 'DELETE',
    headers: {
      ...authHeader()
    }
  });
  await assertResponseIsOk(response);
};
