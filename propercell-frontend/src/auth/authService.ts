
import api from '../api/axios';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  userId: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: string;
  warehouseId: number | null;
}

export const login = async (
  credentials: LoginRequest
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    '/auth/login',
    credentials
  );

  return response.data;
};
