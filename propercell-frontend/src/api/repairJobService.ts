
import api from './axios';

// ==================== TYPES ====================

export type RepairJobStatus = 'PENDING' | 'COMPLETED';

export type RepairPhotoCategory =
  | 'INITIAL_INSPECTION'
  | 'REPAIR_PROGRESS';

export interface RepairJobPartPriceHistory {
  id: number;
  previousPrice: number;
  newPrice: number;
  changedById: number;
  changedByName: string;
  changedAt: string;
}

export interface RepairJobPart {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  quantity: number;
  unitSellingPrice: number;
  lineTotal: number;
  stockMovementId: number;
  addedById: number;
  addedByName: string;
  addedAt: string;
  priceHistory: RepairJobPartPriceHistory[];
}

export interface RepairJobPhoto {
  id: number;
  filePath: string;
  category: RepairPhotoCategory;
  caption: string | null;
  uploadedById: number;
  uploadedByName: string;
  uploadedAt: string;
}

export interface RepairJob {
  id: number;
  jobNumber: string;

  warehouseId: number;
  warehouseName: string;

  customerName: string;
  customerContact: string;

  deviceType: string;
  deviceBrand: string | null;
  deviceModel: string | null;
  serialNumber: string | null;

  reportedIssue: string;
  accessoriesReceived: string | null;
  originalCondition: string | null;

  diagnosis: string | null;
  repairNotes: string | null;

  estimatedCompletionDate: string | null;
  labourCharge: number;

  status: RepairJobStatus;

  assignedTechnicianId: number | null;
  assignedTechnicianName: string | null;

  createdById: number;
  createdByName: string;

  saleId: number | null;
  invoiceNumber: string | null;

  jobNotePdfPath: string | null;

  createdAt: string;
  completedAt: string | null;

  parts: RepairJobPart[];
  photos: RepairJobPhoto[];
}

export interface CreateRepairJobRequest {
  warehouseId: number;
  customerName: string;
  customerContact: string;
  deviceType: string;
  deviceBrand?: string;
  deviceModel?: string;
  serialNumber?: string;
  reportedIssue: string;
  accessoriesReceived?: string;
  originalCondition?: string;
  estimatedCompletionDate?: string;
  labourCharge?: number;
}

export interface UpdateRepairJobRequest {
  diagnosis?: string;
  repairNotes?: string;
  estimatedCompletionDate?: string;
  labourCharge?: number;
}

export interface AssignRepairTechnicianRequest {
  technicianId: number;
}

export interface AddRepairJobPartRequest {
  productId: number;
  quantity: number;
  unitSellingPrice: number;
}

export interface RepairJobPartBatchPreview {
  batchId: number;
  availableQuantity: number;
  quantityToUse: number;
  buyingPrice: number;
  originalSellingPrice: number;
  receivedAt: string;
}

// ==================== API METHODS ====================

const BASE_URL = '/repair-jobs';

export const getRepairJobs = async (): Promise<RepairJob[]> => {
  const response = await api.get(BASE_URL);
  return response.data;
};

export const getRepairJobById = async (
  jobId: number
): Promise<RepairJob> => {
  const response = await api.get(`${BASE_URL}/${jobId}`);
  return response.data;
};

export const createRepairJob = async (
  request: CreateRepairJobRequest
): Promise<RepairJob> => {
  const response = await api.post(BASE_URL, request);
  return response.data;
};

export const updateRepairJob = async (
  jobId: number,
  request: UpdateRepairJobRequest
): Promise<RepairJob> => {
  const response = await api.put(`${BASE_URL}/${jobId}`, request);
  return response.data;
};

export const assignRepairTechnician = async (
  jobId: number,
  request: AssignRepairTechnicianRequest
): Promise<RepairJob> => {
  const response = await api.put(
    `${BASE_URL}/${jobId}/technician`,
    request
  );
  return response.data;
};

export const previewRepairJobPartBatches = async (
  jobId: number,
  productId: number,
  quantity: number
): Promise<RepairJobPartBatchPreview[]> => {
  const response = await api.get(
    `${BASE_URL}/${jobId}/parts/batch-preview`,
    {
      params: { productId, quantity },
    }
  );
  return response.data;
};

export const addRepairJobPart = async (
  jobId: number,
  request: AddRepairJobPartRequest
): Promise<RepairJob> => {
  const response = await api.post(
    `${BASE_URL}/${jobId}/parts`,
    request
  );
  return response.data;
};

export const completeRepairJob = async (
  jobId: number
): Promise<RepairJob> => {
  const response = await api.put(
    `${BASE_URL}/${jobId}/complete`
  );
  return response.data;
};

export const reopenRepairJob = async (
  jobId: number
): Promise<RepairJob> => {
  const response = await api.put(
    `${BASE_URL}/${jobId}/reopen`
  );
  return response.data;
};

export const uploadRepairJobPhoto = async (
  jobId: number,
  file: File,
  category: RepairPhotoCategory,
  caption?: string
): Promise<RepairJob> => {
  const formData = new FormData();

  formData.append('file', file);
  formData.append('category', category);

  if (caption?.trim()) {
    formData.append('caption', caption.trim());
  }

  const response = await api.post(
    `${BASE_URL}/${jobId}/photos`,
    formData
  );

  return response.data;
};

export const getRepairJobPhotoUrl = (
  jobId: number,
  photoId: number
): string => {
  return `${api.defaults.baseURL}${BASE_URL}/${jobId}/photos/${photoId}/image`;
};
