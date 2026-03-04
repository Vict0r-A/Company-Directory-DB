import type {
  CustomerDTO,
  CustomerRegistrationRequest,
  CustomerUpdateRequest
} from '../types/customer';
import { API_BASE_URL, assertResponseIsOk, authHeader, withJson } from './http';

export const registerCustomer = async (payload: CustomerRegistrationRequest) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/customers`, withJson(payload));
  await assertResponseIsOk(response);
  return response.headers.get('Authorization') ?? '';
};

export const createEmployee = async (payload: CustomerRegistrationRequest, role: 'STAFF' | 'ADMIN' = 'STAFF') => {
  const response = await fetch(`${API_BASE_URL}/api/v1/customers/employees?role=${role}`, {
    ...withJson(payload, true)
  });
  await assertResponseIsOk(response);
};

export const getCustomers = async (filters?: {
  search?: string;
  departmentId?: number;
  locationId?: number;
}): Promise<CustomerDTO[]> => {
  const query = new URLSearchParams();
  if (filters?.search) query.set('search', filters.search);
  if (filters?.departmentId) query.set('departmentId', String(filters.departmentId));
  if (filters?.locationId) query.set('locationId', String(filters.locationId));

  const response = await fetch(`${API_BASE_URL}/api/v1/customers${query.toString() ? `?${query}` : ''}`, {
    headers: {
      ...authHeader()
    }
  });
  await assertResponseIsOk(response);
  return response.json();
};

export const updateCustomer = async (id: number, payload: CustomerUpdateRequest) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/customers/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader()
    },
    body: JSON.stringify(payload)
  });
  await assertResponseIsOk(response);
};

export const deleteCustomer = async (id: number) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/customers/${id}`, {
    method: 'DELETE',
    headers: {
      ...authHeader()
    }
  });
  await assertResponseIsOk(response);
};

export const uploadProfileImage = async (id: number, file: File) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/api/v1/customers/${id}/profile-image`, {
    method: 'POST',
    headers: {
      ...authHeader()
    },
    body: formData
  });
  await assertResponseIsOk(response);
};

export const deleteProfileImage = async (id: number) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/customers/${id}/profile-image`, {
    method: 'DELETE',
    headers: {
      ...authHeader()
    }
  });
  await assertResponseIsOk(response);
};

export const customerProfilePictureUrl = (id: number) => `${API_BASE_URL}/api/v1/customers/${id}/profile-image`;
