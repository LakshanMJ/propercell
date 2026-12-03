
import api from './axios';

export interface Product {
  id: number;
  name: string;
  sku: string;
  brand: string | null;
  model: string | null;
  description: string | null;
  unit: string | null;
  currentSellingPrice: number | null;
  active: boolean;
  category: {
    id: number;
    name: string;
  };
}

export interface ProductRequest {
  name: string;
  sku: string;
  categoryId: number;
  brand?: string;
  model?: string;
  description?: string;
  unit?: string;
}

export interface ProductPage {
  content: Product[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export const getProducts = async (
  page = 0,
  size = 10,
  sortBy = 'id',
  direction = 'asc',
  search = ''
): Promise<ProductPage> => {
  const response = await api.get('/products', {
    params: { page, size, sortBy, direction, search },
  });
  return response.data;
};

export const createProduct = async (
  data: ProductRequest
): Promise<Product> => {
  const response = await api.post('/products', data);
  return response.data;
};

export const updateProduct = async (
  id: number,
  data: ProductRequest
): Promise<Product> => {
  const response = await api.put(`/products/${id}`, data);
  return response.data;
};

export const deactivateProduct = async (id: number): Promise<Product> => {
  const response = await api.patch(`/products/${id}/deactivate`);
  return response.data;
};

export const activateProduct = async (id: number): Promise<Product> => {
  const response = await api.patch(`/products/${id}/activate`);
  return response.data;
};

export const getActiveProducts = async (
  page = 0,
  size = 20,
  search = ''
): Promise<ProductPage> => {
  const response = await api.get<ProductPage>('/products/active', {
    params: { page, size, search },
  });

  return response.data;
};

export const updateSellingPrice = async (
  id: number,
  sellingPrice: number
): Promise<Product> => {
  const response = await api.patch<Product>(
    `/products/${id}/selling-price`,
    { sellingPrice }
  );

  return response.data;
};