
import api from './axios';

export interface GoodsReceivedNoteItem {
  id: number;
  deliveryNoteItemId: number;
  purchaseOrderAllocationId: number;
  productId: number;
  productName: string;
  productSku: string;
  shippedQuantity: number;
  receivedQuantity: number;
  acceptedQuantity: number;
  rejectedQuantity: number;
  rejectionReason: string | null;
  notes: string | null;
  stockMovementId: number | null;
}

export interface GoodsReceivedNote {
  id: number;
  grnNumber: string;
  deliveryNoteId: number;
  deliveryNoteNumber: string;
  purchaseOrderId: number;
  poNumber: string;
  warehouseId: number;
  warehouseName: string;
  receivedById: number;
  receivedByName: string;
  receivedAt: string;
  notes: string | null;
  items: GoodsReceivedNoteItem[];
}

export interface CreateGoodsReceivedNoteItemRequest {
  deliveryNoteItemId: number;
  receivedQuantity: number;
  acceptedQuantity: number;
  rejectionReason?: string;
  notes?: string;
}

export interface CreateGoodsReceivedNoteRequest {
  deliveryNoteId: number;
  notes?: string;
  items: CreateGoodsReceivedNoteItemRequest[];
}

const goodsReceivedNoteService = {
  getAll: async (): Promise<GoodsReceivedNote[]> => {
    const response = await api.get<GoodsReceivedNote[]>(
      '/goods-received-notes'
    );
    return response.data;
  },

  getById: async (id: number): Promise<GoodsReceivedNote> => {
    const response = await api.get<GoodsReceivedNote>(
      `/goods-received-notes/${id}`
    );
    return response.data;
  },

  create: async (
    request: CreateGoodsReceivedNoteRequest
  ): Promise<GoodsReceivedNote> => {
    const response = await api.post<GoodsReceivedNote>(
      '/goods-received-notes',
      request
    );
    return response.data;
  },
};

export default goodsReceivedNoteService;
