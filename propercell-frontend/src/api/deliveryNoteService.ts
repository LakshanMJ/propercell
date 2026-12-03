
import api from './axios';

export interface DeliveryNoteItem {
  id: number;
  purchaseOrderAllocationId: number;
  productId: number;
  productName: string;
  productSku: string;
  shippedQuantity: number;
}

export interface DeliveryNote {
  id: number;
  deliveryNoteNumber: string;
  purchaseOrderId: number;
  poNumber: string;
  warehouseId: number;
  warehouseName: string;
  supplierDeliveryNoteNumber: string | null;
  deliveryDate: string;
  recordedById: number;
  recordedByName: string;
  createdAt: string;
  notes: string | null;
  items: DeliveryNoteItem[];
}

export interface CreateDeliveryNoteItemRequest {
  purchaseOrderAllocationId: number;
  shippedQuantity: number;
}

export interface CreateDeliveryNoteRequest {
  purchaseOrderId: number;
  supplierDeliveryNoteNumber?: string;
  deliveryDate: string;
  notes?: string;
  items: CreateDeliveryNoteItemRequest[];
}

const deliveryNoteService = {
  getAll: async (): Promise<DeliveryNote[]> => {
    const response = await api.get<DeliveryNote[]>('/delivery-notes');
    return response.data;
  },

  getById: async (id: number): Promise<DeliveryNote> => {
    const response = await api.get<DeliveryNote>(`/delivery-notes/${id}`);
    return response.data;
  },

  create: async (
    request: CreateDeliveryNoteRequest
  ): Promise<DeliveryNote> => {
    const response = await api.post<DeliveryNote>(
      '/delivery-notes',
      request
    );
    return response.data;
  },
};

export default deliveryNoteService;
