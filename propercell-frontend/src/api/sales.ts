
import api from './axios';

export type PaymentMethod = 'CASH' | 'CARD' | 'BANK_TRANSFER';

export type PaymentStatus =
    | 'PAID'
    | 'PARTIALLY_PAID'
    | 'UNPAID';

export interface SaleItem {
    id: number;
    productId: number;
    productName: string;
    quantity: number;
    unitSellingPrice: number;
    suggestedUnitSellingPrice: number | null;
    lineTotal: number;
    priceOverridden: boolean;
}

export interface Sale {
    id: number;
    invoiceNumber: string;
    customerName: string | null;
    customerPhone: string | null;
    customerEmail: string | null;
    warehouseId: number;
    warehouseName: string;
    createdById: number;
    createdByName: string;
    saleDate: string;
    createdAt: string;
    subtotal: number;
    discount: number;
    grandTotal: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    amountPaid: number;
    balance: number;
    notes: string | null;
    items: SaleItem[];
}

export interface SaleSummary {
    todaySales: number;
    todayTransactions: number;
    monthSales: number;
    monthTransactions: number;
    outstanding: number;
    outstandingTransactions: number;
}

export interface SalesPage {
    content: Sale[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export interface SalesQuery {
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: 'ASC' | 'DESC';
    search?: string;
    warehouseId?: number;
    paymentMethod?: PaymentMethod;
    paymentStatus?: PaymentStatus;
}

// Inventory for New Sale

export interface SaleInventoryBatch {
    batchId: number;
    remainingQuantity: number;
    originalSellingPrice: number | null;
    receivedAt: string;
}

export interface SaleInventoryProduct {
    productId: number;
    productName: string;
    sku: string;
    unit: string | null;
    totalAvailableQuantity: number;
    batches: SaleInventoryBatch[];
}

// Create Sale

export interface CreateSaleItemRequest {
    productId: number;
    quantity: number;
    unitSellingPrice: number;
}

export interface CreateSaleRequest {
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    warehouseId: number;
    repairJobId?: number;
    saleDate?: string;
    discount: number;
    paymentMethod: PaymentMethod;
    amountPaid: number;
    notes?: string;
    items: CreateSaleItemRequest[];
}

export const getSales = async (
    params: SalesQuery
): Promise<SalesPage> => {
    const response = await api.get<SalesPage>('/sales', {
        params,
    });

    return response.data;
};

export const getSaleById = async (
    id: number
): Promise<Sale> => {
    const response = await api.get<Sale>(`/sales/${id}`);

    return response.data;
};

export const getSaleInventory = async (
    warehouseId: number
): Promise<SaleInventoryProduct[]> => {
    const response = await api.get<SaleInventoryProduct[]>(
        '/sales/inventory',
        {
            params: { warehouseId },
        }
    );

    return response.data;
};

export const createSale = async (
    data: CreateSaleRequest
): Promise<Sale> => {
    const response = await api.post<Sale>('/sales', data);

    return response.data;
};

export const downloadSaleInvoice = async (
    id: number
): Promise<Blob> => {
    const response = await api.get(`/sales/${id}/invoice`, {
        responseType: 'blob',
    });

    return response.data;
};

export const getSalesSummary = async (): Promise<SaleSummary> => {
    const response = await api.get<SaleSummary>('/sales/summary');
    return response.data;
};
