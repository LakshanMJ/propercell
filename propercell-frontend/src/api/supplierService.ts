
import api from './axios';

export interface Supplier {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    address: string | null;
    contactPerson: string | null;
    active: boolean;
}

export interface SupplierPage {
    content: Supplier[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export interface SupplierQuery {
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: 'asc' | 'desc';
    search?: string;
    active?: boolean;
}

export interface SupplierRequest {
    name: string;
    email: string;
    phone?: string;
    address?: string;
    contactPerson?: string;
}

export const getSuppliers = async (
    params: SupplierQuery
): Promise<SupplierPage> => {
    const response = await api.get<SupplierPage>(
        '/suppliers',
        { params }
    );
    return response.data;
};

export const getSupplierById = async (
    id: number
): Promise<Supplier> => {
    const response = await api.get<Supplier>(
        `/suppliers/${id}`
    );
    return response.data;
};

export const createSupplier = async (
    data: SupplierRequest
): Promise<Supplier> => {
    const response = await api.post<Supplier>(
        '/suppliers',
        data
    );
    return response.data;
};

export const updateSupplier = async (
    id: number,
    data: SupplierRequest
): Promise<Supplier> => {
    const response = await api.put<Supplier>(
        `/suppliers/${id}`,
        data
    );
    return response.data;
};

export const deactivateSupplier = async (
    id: number
): Promise<Supplier> => {
    const response = await api.patch<Supplier>(
        `/suppliers/${id}/deactivate`
    );
    return response.data;
};

export const activateSupplier = async (
    id: number
): Promise<Supplier> => {
    const response = await api.patch<Supplier>(
        `/suppliers/${id}/activate`
    );
    return response.data;
};
