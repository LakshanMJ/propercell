
import api from './axios';

export type PurchaseOrderStatus =
    | 'PENDING_APPROVAL'
    | 'APPROVED'
    | 'REJECTED'
    | 'ISSUED'
    | 'PARTIALLY_RECEIVED'
    | 'FULLY_RECEIVED'
    | 'CANCELLED';

export interface PurchaseOrderAllocation {
    id: number;
    purchaseRequisitionId: number;
    purchaseRequisitionItemId: number;
    warehouseId: number;
    warehouseName: string;
    allocatedQuantity: number;
}

export interface PurchaseOrderItem {
    id: number;
    productId: number;
    productName: string;
    productSku: string;
    orderedQuantity: number;
    unitBuyingPrice: number | null;
    totalAmount: number | null;
    allocations: PurchaseOrderAllocation[];
}

export interface PurchaseOrder {
    id: number;
    poNumber: string;
    supplierId: number;
    supplierName: string;
    createdById: number;
    createdByName: string;
    approvedById: number | null;
    approvedByName: string | null;
    approvedAt: string | null;
    rejectedById: number | null;
    rejectedByName: string | null;
    rejectedAt: string | null;
    issuedById: number | null;
    issuedByName: string | null;
    issuedAt: string | null;
    status: PurchaseOrderStatus;
    createdAt: string;
    rejectionReason: string | null;
    totalAmount: number | null;
    items: PurchaseOrderItem[];
}

export interface PurchaseOrderPage {
    content: PurchaseOrder[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export interface PurchaseOrderQuery {
    page?: number;
    size?: number;
    sort?: string;
    search?: string;
    status?: PurchaseOrderStatus;
}

export interface RejectPurchaseOrderRequest {
    reason: string;
}

export interface EligibleRequisitionItem {
    purchaseRequisitionId: number;
    purchaseRequisitionStatus: string;
    purchaseRequisitionItemId: number;
    warehouseId: number;
    warehouseName: string;
    productId: number;
    productName: string;
    productSku: string;
    requestedQuantity: number;
    orderedQuantity: number;
    remainingQuantity: number;
}

export interface CreatePurchaseOrderAllocationRequest {
    purchaseRequisitionItemId: number;
    allocatedQuantity: number;
}

export interface CreatePurchaseOrderItemRequest {
    productId: number;
    unitBuyingPrice: number;
    allocations: CreatePurchaseOrderAllocationRequest[];
}

export interface CreatePurchaseOrderRequest {
    supplierId: number;
    items: CreatePurchaseOrderItemRequest[];
}

export const getPurchaseOrders = async (
    params: PurchaseOrderQuery
): Promise<PurchaseOrderPage> => {
    const response = await api.get<PurchaseOrderPage>(
        '/purchase-orders',
        { params }
    );

    return response.data;
};

export const getPurchaseOrderById = async (
    id: number
): Promise<PurchaseOrder> => {
    const response = await api.get<PurchaseOrder>(
        `/purchase-orders/${id}`
    );

    return response.data;
};

export const approvePurchaseOrder = async (
    id: number
): Promise<PurchaseOrder> => {
    const response = await api.put<PurchaseOrder>(
        `/purchase-orders/${id}/approve`
    );

    return response.data;
};

export const rejectPurchaseOrder = async (
    id: number,
    data: RejectPurchaseOrderRequest
): Promise<PurchaseOrder> => {
    const response = await api.put<PurchaseOrder>(
        `/purchase-orders/${id}/reject`,
        data
    );

    return response.data;
};

export const downloadPurchaseOrderPdf = async (
    id: number
): Promise<Blob> => {
    const response = await api.get(
        `/purchase-orders/${id}/pdf`,
        { responseType: 'blob' }
    );

    return response.data;
};

export const getEligibleRequisitionItems = async (): Promise<EligibleRequisitionItem[]> => {
    const response = await api.get<EligibleRequisitionItem[]>(
        '/purchase-orders/eligible-requisition-items'
    );
    return response.data;
};

export const createPurchaseOrder = async (
    data: CreatePurchaseOrderRequest
): Promise<PurchaseOrder> => {
    const response = await api.post<PurchaseOrder>(
        '/purchase-orders',
        data
    );
    return response.data;
};