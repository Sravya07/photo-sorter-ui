import { useState, useEffect } from 'react';
import {
  Images,
  Calendar,
  ChevronDown,
  Heart,
  File,
} from 'lucide-react';
import { getMediaByDate, getAvailableYears, getMonthsForYear } from '../services/api';
import type { MediaFile } from '../types';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Browse() {
  const [years, setYears] = useState<number[]>([]);
  const [months, setMonths] = useState<{ month: number; count: number }[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [photos, setPhotos] = useState<MediaFile[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<MediaFile | null>(null);

  useEffect(() => {
    loadYears();
  }, []);

  useEffect(() => {
    if (selectedYear) {
      loadMonths(selectedYear);
    }
  }, [selectedYear]);

  useEffect(() => {
    if (selectedYear) {
      loadPhotos();
    }
  }, [selectedYear, selectedMonth, selectedDay]);

  const loadYears = async () => {
    try {
      const data = await getAvailableYears();
      setYears(data.years);
      if (data.years.length > 0) {
        setSelectedYear(data.years[0]);
      }
    } catch (err) {
      console.error('Failed to load years:', err);
    }
  };

  const loadMonths = async (year: number) => {
    try {
      const data = await getMonthsForYear(year);
      setMonths(data.months);
    } catch (err) {
      console.error('Failed to load months:', err);
    }
  };

  const loadPhotos = async () => {
    if (!selectedYear) return;

    try {
      setLoading(true);
      const data = await getMediaByDate(
        selectedYear,
        selectedMonth ?? undefined,
        selectedDay ?? undefined
      );
      setPhotos(data.files);
      setTotalCount(data.total_count);
    } catch (err) {
      console.error('Failed to load photos:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Unknown';
    return new Date(dateStr).toLocaleString();
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>
          <Images size={28} />
          Browse Photos
        </h1>
        <p>View photos organized by date</p>
      </header>

      <div className="browse-layout">
        <aside className="filter-sidebar">
          <div className="filter-section">
            <h3>
              <Calendar size={18} />
              Year
            </h3>
            <div className="filter-options">
              {years.map((year) => (
                <button
                  key={year}
                  className={`filter-btn ${selectedYear === year ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedYear(year);
                    setSelectedMonth(null);
                    setSelectedDay(null);
                  }}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>

          {selectedYear && months.length > 0 && (
            <div className="filter-section">
              <h3>
                <ChevronDown size={18} />
                Month
              </h3>
              <div className="filter-options">
                <button
                  className={`filter-btn ${selectedMonth === null ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedMonth(null);
                    setSelectedDay(null);
                  }}
                >
                  All months
                </button>
                {months.map(({ month, count }) => (
                  <button
                    key={month}
                    className={`filter-btn ${selectedMonth === month ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedMonth(month);
                      setSelectedDay(null);
                    }}
                  >
                    {MONTH_NAMES[month - 1]} ({count})
                  </button>
                ))}
              </div>
            </div>
          )}

          {years.length === 0 && (
            <div className="empty-state">
              <p>No photos scanned yet.</p>
              <p>Go to Scan to add photos.</p>
            </div>
          )}
        </aside>

        <div className="browse-content">
          <div className="browse-header">
            <h2>
              {selectedYear && (
                <>
                  {selectedMonth ? MONTH_NAMES[selectedMonth - 1] : ''} {selectedYear}
                </>
              )}
            </h2>
            <span className="photo-count">{totalCount.toLocaleString()} photos</span>
          </div>

          {loading ? (
            <div className="loading">Loading photos...</div>
          ) : photos.length === 0 ? (
            <div className="empty-state">
              <Images size={48} />
              <p>No photos found for this period</p>
            </div>
          ) : (
            <div className="photo-grid">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="photo-card"
                  onClick={() => setSelectedPhoto(photo)}
                >
                  <div className="photo-placeholder">
                    <File size={32} />
                    <span>{photo.filename.split('.').pop()?.toUpperCase()}</span>
                  </div>
                  <div className="photo-info">
                    <span className="photo-name" title={photo.filename}>
                      {photo.filename}
                    </span>
                    {photo.is_favorite && (
                      <Heart size={14} className="text-favorite" fill="currentColor" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedPhoto && (
        <div className="modal-overlay" onClick={() => setSelectedPhoto(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedPhoto.filename}</h3>
              <button onClick={() => setSelectedPhoto(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="photo-details">
                <div className="detail-row">
                  <span className="detail-label">Path:</span>
                  <code className="detail-value">{selectedPhoto.file_path}</code>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Size:</span>
                  <span className="detail-value">{formatFileSize(selectedPhoto.file_size)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Date Taken:</span>
                  <span className="detail-value">{formatDate(selectedPhoto.date_taken)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Scanned:</span>
                  <span className="detail-value">{formatDate(selectedPhoto.scanned_at)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Favorite:</span>
                  <span className="detail-value">
                    {selectedPhoto.is_favorite ? (
                      <Heart size={16} className="text-favorite" fill="currentColor" />
                    ) : (
                      'No'
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
