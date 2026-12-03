
import api from './axios';

export interface Stock {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    sku: string;
    price: number;
    brand: string | null;
    model: string | null;
    active: boolean;
  };
  warehouse: {
    id: number;
    name: string;
    location: string;
    active: boolean;
  };
}

export const getStocks = async (): Promise<Stock[]> => {
  const response = await api.get('/stock');
  return response.data;
};
