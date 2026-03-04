export type Gender = 'MALE' | 'FEMALE';

export interface CustomerDTO {
  id: number;
  name: string;
  email: string;
  gender: Gender;
  age: number;
  role: 'ADMIN' | 'STAFF';
  username: string;
  profileImageId: string | null;
  departmentId: number | null;
  departmentName: string | null;
  locationId: number | null;
  locationName: string | null;
}

export interface DepartmentDTO {
  id: number;
  name: string;
  memberCount: number;
}

export interface LocationDTO {
  id: number;
  name: string;
  memberCount: number;
}

export interface CustomerRegistrationRequest {
  name: string;
  email: string;
  password: string;
  age: number;
  gender: Gender;
  departmentId?: number;
  locationId?: number;
}

export interface CustomerUpdateRequest {
  name?: string;
  email?: string;
  age?: number;
  gender?: Gender;
  departmentId?: number;
  locationId?: number;
}
