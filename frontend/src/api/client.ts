import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

export interface DocumentListItem {
  id: number;
  name: string;
  originalFileName: string;
  type: string;
  category: string;
  size: number;
  tags: string;
  uploadedBy: string;
  createdAt: string;
  viewCount: number;
}

export interface DocumentDetail extends DocumentListItem {
  hash: string;
  updatedAt: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface DuplicateMatch {
  id: number;
  name: string;
  uploadedBy: string;
  createdAt: string;
}

export interface DuplicateCheckResponse {
  isDuplicate: boolean;
  matches: DuplicateMatch[];
}

export interface Stats {
  totalDocs: number;
  byType: { type: string; count: number }[];
  byCategory: { category: string; count: number }[];
}

export const fetchDocuments = (params: Record<string, string | number>) =>
  api.get<PagedResult<DocumentListItem>>("/documents", { params });

export const fetchDocument = (id: number, userId?: string) =>
  api.get<DocumentDetail>(`/documents/${id}`, { params: { userId } });

export const fetchRecentViews = (userId: string) =>
  api.get(`/documents/recent-views`, { params: { userId } });

export const fetchStats = () => api.get<Stats>("/stats");

export const uploadDocument = (formData: FormData) =>
  api.post("/documents", formData);

export const checkDuplicate = (hash: string, fileName: string, size: number) =>
  api.post<DuplicateCheckResponse>("/documents/duplicate-check", {
    hash,
    fileName,
    size,
  });

export default api;
