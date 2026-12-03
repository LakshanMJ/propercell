
import api from './axios';

export type PurchaseRequisitionStatus =
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED'
    | 'PARTIALLY_ORDERED'
    | 'ORDERED'
    | 'CANCELLED';

export interface PurchaseRequisitionItem {
    id: number;
    productId: number;
    productName: string;
    requestedQuantity: number;
}

export interface PurchaseRequisition {
    id: number;
    warehouseId: number;
    warehouseName: string;
    requestedById: number;
    requestedByName: string;
    status: PurchaseRequisitionStatus;
    notes: string | null;
    createdAt: string;
    reviewedById: number | null;
    reviewedByName: string | null;
    reviewedAt: string | null;
    rejectionReason: string | null;
    items: PurchaseRequisitionItem[];
}

export interface PurchaseRequisitionPage {
    content: PurchaseRequisition[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export interface PurchaseRequisitionQuery {
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: 'ASC' | 'DESC';
    search?: string;
    warehouseId?: number;
    status?: PurchaseRequisitionStatus;
}

export interface CreatePurchaseRequisitionItemRequest {
    productId: number;
    requestedQuantity: number;
}

export interface CreatePurchaseRequisitionRequest {
    warehouseId: number;
    notes?: string;
    items: CreatePurchaseRequisitionItemRequest[];
}

export interface RejectPurchaseRequisitionRequest {
    reason: string;
}

export const getPurchaseRequisitions = async (
    params: PurchaseRequisitionQuery
): Promise<PurchaseRequisitionPage> => {
    const response = await api.get<PurchaseRequisitionPage>(
        '/purchase-requisitions',
        { params }
    );

    return response.data;
};

export const getPurchaseRequisitionById = async (
    id: number
): Promise<PurchaseRequisition> => {
    const response = await api.get<PurchaseRequisition>(
        `/purchase-requisitions/${id}`
    );

    return response.data;
};

export const createPurchaseRequisition = async (
    data: CreatePurchaseRequisitionRequest
): Promise<PurchaseRequisition> => {
    const response = await api.post<PurchaseRequisition>(
        '/purchase-requisitions',
        data
    );

    return response.data;
};

export const approvePurchaseRequisition = async (
    id: number
): Promise<PurchaseRequisition> => {
    const response = await api.put<PurchaseRequisition>(
        `/purchase-requisitions/${id}/approve`
    );

    return response.data;
};

export const rejectPurchaseRequisition = async (
    id: number,
    data: RejectPurchaseRequisitionRequest
): Promise<PurchaseRequisition> => {
    const response = await api.put<PurchaseRequisition>(
        `/purchase-requisitions/${id}/reject`,
        data
    );

    return response.data;
};
