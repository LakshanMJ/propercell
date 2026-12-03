
import api from './axios';

export type MovementType = 'IN' | 'OUT' | 'TRANSFER';

export interface StockMovement {
    id: number;
    product: {
        id: number;
        name: string;
        sku: string;
    };
    sourceWarehouse: {
        id: number;
        name: string;
    } | null;
    destinationWarehouse: {
        id: number;
        name: string;
    } | null;
    movementType: MovementType;
    quantity: number;
    note: string | null;
    createdAt: string;
}

export interface StockMovementPage {
    content: StockMovement[];
    totalPages: number;
    totalElements: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
}

export interface StockMovementParams {
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: 'asc' | 'desc';
}

export const getStockMovements = async (
    params: StockMovementParams = {}
): Promise<StockMovementPage> => {
    const response = await api.get<StockMovementPage>(
        '/stock-movements',
        {
            params: {
                page: params.page ?? 0,
                size: params.size ?? 10,
                sortBy: params.sortBy ?? 'createdAt',
                direction: params.direction ?? 'desc',
            },
        }
    );

    return response.data;
};

export const getStockMovementById = async (
    id: number
): Promise<StockMovement> => {
    const response = await api.get<StockMovement>(
        `/stock-movements/${id}`
    );

    return response.data;
};

export const createStockMovement = async (
    data: {
        productId: number;
        sourceWarehouseId?: number;
        destinationWarehouseId?: number;
        movementType: MovementType;
        quantity: number;
        buyingPrice?: number;
        sellingPrice?: number;
        note?: string;
    }
): Promise<StockMovement> => {
    const response = await api.post<StockMovement>(
        '/stock-movements',
        data
    );

    return response.data;
};
