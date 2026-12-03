
import api from './axios';

export interface Role {
    id: number;
    name: string;
    description: string;
    active: boolean;
}

export interface CreateRoleRequest {
    name: string;
    description: string;
}

export type UpdateRoleRequest = CreateRoleRequest;

export const getRoles = async (): Promise<Role[]> => {
    const response = await api.get<Role[]>('/roles');
    return response.data;
};

export const getRoleById = async (id: number): Promise<Role> => {
    const response = await api.get<Role>(`/roles/${id}`);
    return response.data;
};

export const createRole = async (
    data: CreateRoleRequest
): Promise<Role> => {
    const response = await api.post<Role>('/roles', data);
    return response.data;
};

export const updateRole = async (
    id: number,
    data: UpdateRoleRequest
): Promise<Role> => {
    const response = await api.put<Role>(`/roles/${id}`, data);
    return response.data;
};

export const activateRole = async (id: number): Promise<Role> => {
    const response = await api.patch<Role>(`/roles/${id}/activate`);
    return response.data;
};

export const deactivateRole = async (id: number): Promise<Role> => {
    const response = await api.patch<Role>(`/roles/${id}/deactivate`);
    return response.data;
};
