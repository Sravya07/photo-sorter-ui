import axios from 'axios';
import type {
  ScanStatus,
  MediaQueryResponse,
  DuplicatesResponse,
  OrganizeResponse,
  Stats,
  DuplicateAction,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health check
export const healthCheck = async () => {
  const response = await api.get('/');
  return response.data;
};

// Stats
export const getStats = async (): Promise<Stats> => {
  const response = await api.get('/stats');
  return response.data;
};

// Scanning
export const startScan = async (folderPath: string, includeSubfolders = true) => {
  const response = await api.post('/scan', {
    folder_path: folderPath,
    include_subfolders: includeSubfolders,
  });
  return response.data;
};

export const getScanStatus = async (sessionId: number): Promise<ScanStatus> => {
  const response = await api.get(`/scan/status/${sessionId}`);
  return response.data;
};

export const getScanSessions = async (status?: string, limit = 10) => {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  params.append('limit', limit.toString());

  const response = await api.get(`/scan/sessions?${params}`);
  return response.data;
};

// Media queries
export const getMediaByDate = async (
  year?: number,
  month?: number,
  day?: number,
  folderPath?: string
): Promise<MediaQueryResponse> => {
  const params = new URLSearchParams();
  if (year) params.append('year', year.toString());
  if (month) params.append('month', month.toString());
  if (day) params.append('day', day.toString());
  if (folderPath) params.append('folder_path', folderPath);

  const response = await api.get(`/media?${params}`);
  return response.data;
};

export const getAvailableYears = async (folderPath?: string) => {
  const params = folderPath ? `?folder_path=${encodeURIComponent(folderPath)}` : '';
  const response = await api.get(`/media/years${params}`);
  return response.data;
};

export const getMonthsForYear = async (year: number, folderPath?: string) => {
  const params = folderPath ? `?folder_path=${encodeURIComponent(folderPath)}` : '';
  const response = await api.get(`/media/months/${year}${params}`);
  return response.data;
};

// Duplicates
export const getDuplicates = async (
  folderPath?: string,
  threshold = 10,
  rescan = false,
  status?: string
): Promise<DuplicatesResponse> => {
  const params = new URLSearchParams();
  if (folderPath) params.append('folder_path', folderPath);
  params.append('threshold', threshold.toString());
  params.append('rescan', rescan.toString());
  if (status) params.append('status', status);

  const response = await api.get(`/duplicates?${params}`);
  return response.data;
};

export const getDuplicateGroup = async (groupId: number) => {
  const response = await api.get(`/duplicates/${groupId}`);
  return response.data;
};

export const applyDuplicateAction = async (
  groupId: number,
  action: DuplicateAction,
  fileIds: number[],
  keepFileId?: number
) => {
  const response = await api.post(`/duplicates/${groupId}/action`, {
    action,
    file_ids: fileIds,
    keep_file_id: keepFileId,
  });
  return response.data;
};

// Organization
export const previewOrganize = async (folderPath: string) => {
  const response = await api.get(`/organize/preview?folder_path=${encodeURIComponent(folderPath)}`);
  return response.data;
};

export const organizePhotos = async (folderPath: string, dryRun = false): Promise<OrganizeResponse> => {
  const response = await api.post('/organize', {
    folder_path: folderPath,
    dry_run: dryRun,
  });
  return response.data;
};

// Image URL helper (for displaying images)
export const getImageUrl = (filePath: string) => {
  // For local files, we need to serve them through the API or use file:// protocol
  // This is a placeholder - in production, you'd want a proper image serving endpoint
  return `file://${filePath}`;
};

export default api;
