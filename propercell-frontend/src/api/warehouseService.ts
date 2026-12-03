import api from './axios';

export interface Warehouse {
    id: number;
    name: string;
    location: string | null;
    description: string | null;
    active: boolean;
}

export interface WarehouseRequest {
    name: string;
    location: string;
    description: string;
}

export const getWarehouses = async (): Promise<Warehouse[]> => {
    const response = await api.get<Warehouse[]>('/warehouses');
    return response.data;
};

export const getWarehouseById = async (id: number): Promise<Warehouse> => {
    const response = await api.get<Warehouse>(`/warehouses/${id}`);
    return response.data;
};

export const createWarehouse = async (
    data: WarehouseRequest
): Promise<Warehouse> => {
    const response = await api.post<Warehouse>('/warehouses', data);
    return response.data;
};

export const updateWarehouse = async (
    id: number,
    data: WarehouseRequest
): Promise<Warehouse> => {
    const response = await api.put<Warehouse>(`/warehouses/${id}`, data);
    return response.data;
};

export const deactivateWarehouse = async (id: number): Promise<Warehouse> => {
    const response = await api.patch<Warehouse>(`/warehouses/${id}/deactivate`);
    return response.data;
};

export const activateWarehouse = async (id: number): Promise<Warehouse> => {
    const response = await api.patch<Warehouse>(`/warehouses/${id}/activate`);
    return response.data;
};