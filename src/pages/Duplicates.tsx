import { useState, useEffect } from 'react';
import {
  Copy,
  RefreshCw,
  Check,
  Trash2,
  Heart,
  Clock,
  ChevronLeft,
  ChevronRight,
  File,
} from 'lucide-react';
import { getDuplicates, applyDuplicateAction } from '../services/api';
import type { DuplicateGroup, DuplicateAction } from '../types';

export default function Duplicates() {
  const [groups, setGroups] = useState<DuplicateGroup[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<Set<number>>(new Set());
  const [keepFileId, setKeepFileId] = useState<number | null>(null);
  const [threshold, setThreshold] = useState(10);
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    loadDuplicates(false);
  }, []);

  const loadDuplicates = async (rescan: boolean) => {
    try {
      if (rescan) {
        setScanning(true);
      } else {
        setLoading(true);
      }
      const data = await getDuplicates(undefined, threshold, rescan, 'pending');
      setGroups(data.groups);
      setCurrentIndex(0);
      resetSelection();
    } catch (err) {
      console.error('Failed to load duplicates:', err);
    } finally {
      setLoading(false);
      setScanning(false);
    }
  };

  const resetSelection = () => {
    setSelectedFiles(new Set());
    setKeepFileId(null);
  };

  const currentGroup = groups[currentIndex];

  const toggleFileSelection = (fileId: number) => {
    const newSelection = new Set(selectedFiles);
    if (newSelection.has(fileId)) {
      newSelection.delete(fileId);
      if (keepFileId === fileId) {
        setKeepFileId(null);
      }
    } else {
      newSelection.add(fileId);
    }
    setSelectedFiles(newSelection);
  };

  const selectAllFiles = () => {
    if (!currentGroup) return;
    const allIds = new Set(currentGroup.files.map((f) => f.id));
    setSelectedFiles(allIds);
  };

  const handleAction = async (action: DuplicateAction) => {
    if (!currentGroup || selectedFiles.size === 0) return;

    try {
      setActionInProgress(true);
      await applyDuplicateAction(
        currentGroup.group_id,
        action,
        Array.from(selectedFiles),
        keepFileId ?? undefined
      );

      // Move to next group
      if (currentIndex < groups.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        // Reload to get remaining groups
        await loadDuplicates(false);
      }
      resetSelection();
    } catch (err) {
      console.error('Failed to apply action:', err);
    } finally {
      setActionInProgress(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>
            <Copy size={28} />
            Duplicates
          </h1>
        </header>
        <div className="loading">Loading duplicate groups...</div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>
          <Copy size={28} />
          Duplicates
        </h1>
        <p>Review and manage duplicate photos</p>
      </header>

      <section className="card">
        <div className="duplicates-controls">
          <div className="threshold-control">
            <label htmlFor="threshold">Similarity Threshold:</label>
            <input
              id="threshold"
              type="range"
              min="1"
              max="30"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
            />
            <span>{threshold}</span>
          </div>

          <button
            onClick={() => loadDuplicates(true)}
            disabled={scanning}
            className="btn btn-secondary"
          >
            {scanning ? (
              <>
                <RefreshCw size={18} className="spinning" />
                Scanning...
              </>
            ) : (
              <>
                <RefreshCw size={18} />
                Rescan
              </>
            )}
          </button>
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="empty-state card">
          <Copy size={48} />
          <h3>No Duplicates Found</h3>
          <p>No duplicate groups to review. Try rescanning with a higher threshold.</p>
        </div>
      ) : (
        <>
          <div className="duplicates-navigation">
            <button
              onClick={() => {
                setCurrentIndex(Math.max(0, currentIndex - 1));
                resetSelection();
              }}
              disabled={currentIndex === 0}
              className="btn btn-icon"
            >
              <ChevronLeft size={20} />
            </button>

            <span className="nav-info">
              Group {currentIndex + 1} of {groups.length}
              {currentGroup && (
                <span className="similarity-badge">
                  {currentGroup.similarity_score.toFixed(0)}% similar
                </span>
              )}
            </span>

            <button
              onClick={() => {
                setCurrentIndex(Math.min(groups.length - 1, currentIndex + 1));
                resetSelection();
              }}
              disabled={currentIndex === groups.length - 1}
              className="btn btn-icon"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {currentGroup && (
            <section className="card duplicate-group">
              <div className="group-header">
                <h3>{currentGroup.files.length} Similar Photos</h3>
                <button onClick={selectAllFiles} className="btn btn-text">
                  Select All
                </button>
              </div>

              <div className="duplicate-files">
                {currentGroup.files.map((file) => (
                  <div
                    key={file.id}
                    className={`duplicate-file ${selectedFiles.has(file.id) ? 'selected' : ''} ${
                      keepFileId === file.id ? 'keep' : ''
                    }`}
                    onClick={() => toggleFileSelection(file.id)}
                  >
                    <div className="file-preview">
                      <File size={40} />
                    </div>

                    <div className="file-info">
                      <span className="file-name" title={file.filename}>
                        {file.filename}
                      </span>
                      <span className="file-size">{formatFileSize(file.file_size)}</span>
                      <span className="file-date">
                        {file.date_taken
                          ? new Date(file.date_taken).toLocaleDateString()
                          : 'Unknown date'}
                      </span>
                    </div>

                    <div className="file-actions">
                      {selectedFiles.has(file.id) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setKeepFileId(keepFileId === file.id ? null : file.id);
                          }}
                          className={`btn btn-small ${keepFileId === file.id ? 'btn-success' : ''}`}
                          title="Mark as file to keep"
                        >
                          Keep
                        </button>
                      )}
                    </div>

                    {selectedFiles.has(file.id) && (
                      <div className="selected-indicator">
                        <Check size={16} />
                      </div>
                    )}

                    {keepFileId === file.id && (
                      <div className="keep-indicator">KEEP</div>
                    )}
                  </div>
                ))}
              </div>

              <div className="group-actions">
                <button
                  onClick={() => handleAction('keep')}
                  disabled={selectedFiles.size === 0 || actionInProgress}
                  className="btn btn-secondary"
                >
                  <Check size={18} />
                  Keep All
                </button>

                <button
                  onClick={() => handleAction('delete')}
                  disabled={selectedFiles.size === 0 || actionInProgress}
                  className="btn btn-danger"
                  title={keepFileId ? 'Delete selected except the one marked to keep' : 'Delete all selected'}
                >
                  <Trash2 size={18} />
                  Delete{keepFileId ? ' Others' : ''}
                </button>

                <button
                  onClick={() => handleAction('favorite')}
                  disabled={selectedFiles.size === 0 || actionInProgress}
                  className="btn btn-favorite"
                >
                  <Heart size={18} />
                  Favorite
                </button>

                <button
                  onClick={() => handleAction('decide_later')}
                  disabled={actionInProgress}
                  className="btn btn-text"
                >
                  <Clock size={18} />
                  Skip
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
