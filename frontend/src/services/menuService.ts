import { CATALOG, type MenuItem } from '../data/menu';
import api from './api';

export async function fetchMenu(): Promise<MenuItem[]> {
  const response = await api.get<MenuItem[]>('/menu');
  if (!Array.isArray(response.data) || response.data.length === 0) return CATALOG;
  return response.data;
}
