export interface MediaFile {
  id: number;
  file_path: string;
  filename: string;
  file_size: number;
  date_taken: string | null;
  year: number | null;
  month: number | null;
  day: number | null;
  is_favorite: boolean;
  scanned_at: string;
}

export interface ScanStatus {
  session_id: number;
  folder_path: string;
  status: 'in_progress' | 'completed' | 'failed';
  total_files: number;
  processed_files: number;
  failed_files: number;
  progress_percent: number;
  last_processed_file: string | null;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
}

export interface DuplicateGroup {
  group_id: number;
  files: MediaFile[];
  similarity_score: number;
  status: 'pending' | 'reviewed' | 'resolved';
}

export interface DuplicatesResponse {
  total_groups: number;
  groups: DuplicateGroup[];
}

export interface MediaQueryResponse {
  total_count: number;
  files: MediaFile[];
  query: {
    year: number | null;
    month: number | null;
    day: number | null;
    folder_path: string | null;
  };
}

export interface OrganizePreviewItem {
  source_path: string;
  destination_path: string;
  date_taken: string | null;
}

export interface OrganizeResponse {
  success: boolean;
  message: string;
  files_moved: number;
  files_skipped: number;
  preview: OrganizePreviewItem[] | null;
}

export interface Stats {
  total_files: number;
  total_favorites: number;
  organized_files: number;
  pending_duplicate_groups: number;
  year_range: {
    min: number | null;
    max: number | null;
  };
}

export type DuplicateAction = 'keep' | 'delete' | 'favorite' | 'decide_later';
