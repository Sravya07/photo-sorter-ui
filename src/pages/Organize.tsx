import { useState } from 'react';
import {
  FolderTree,
  Play,
  Eye,
  CheckCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { previewOrganize, organizePhotos } from '../services/api';
import type { OrganizePreviewItem, OrganizeResponse } from '../types';

export default function Organize() {
  const [folderPath, setFolderPath] = useState('');
  const [preview, setPreview] = useState<OrganizePreviewItem[]>([]);
  const [result, setResult] = useState<OrganizeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [organizing, setOrganizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePreview = async () => {
    if (!folderPath.trim()) {
      setError('Please enter a folder path');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      setResult(null);
      const data = await previewOrganize(folderPath);
      setPreview(data.preview);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load preview';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleOrganize = async (dryRun: boolean) => {
    if (!folderPath.trim()) {
      setError('Please enter a folder path');
      return;
    }

    try {
      setError(null);
      setOrganizing(true);
      const data = await organizePhotos(folderPath, dryRun);
      setResult(data);
      if (!dryRun) {
        setPreview([]);
      } else if (data.preview) {
        setPreview(data.preview);
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to organize photos';
      setError(errorMessage);
    } finally {
      setOrganizing(false);
    }
  };

  const getDestinationFolder = (destPath: string) => {
    const parts = destPath.split('/');
    // Get Year/Month part
    const yearMonthParts = parts.slice(-3, -1);
    return yearMonthParts.join('/');
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>
          <FolderTree size={28} />
          Organize Photos
        </h1>
        <p>Sort photos into Year/Month folder structure based on EXIF data</p>
      </header>

      <section className="card">
        <h2>Select Folder to Organize</h2>

        <div className="form-group">
          <label htmlFor="folderPath">Folder Path</label>
          <input
            id="folderPath"
            type="text"
            value={folderPath}
            onChange={(e) => setFolderPath(e.target.value)}
            placeholder="/Users/yourname/Pictures"
            disabled={organizing}
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="button-group">
          <button
            onClick={handlePreview}
            disabled={loading || organizing || !folderPath.trim()}
            className="btn btn-secondary"
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="spinning" />
                Loading...
              </>
            ) : (
              <>
                <Eye size={18} />
                Preview Changes
              </>
            )}
          </button>

          <button
            onClick={() => handleOrganize(false)}
            disabled={organizing || !folderPath.trim()}
            className="btn btn-primary"
          >
            {organizing ? (
              <>
                <RefreshCw size={18} className="spinning" />
                Organizing...
              </>
            ) : (
              <>
                <Play size={18} />
                Organize Now
              </>
            )}
          </button>
        </div>
      </section>

      <section className="card info-card">
        <h3>How it works</h3>
        <div className="folder-structure-preview">
          <p>Your photos will be organized into this structure:</p>
          <pre className="folder-tree">
{`your-folder/
├── 2023/
│   ├── 01-January/
│   │   └── photo1.jpg
│   ├── 02-February/
│   │   └── photo2.jpg
│   └── ...
├── 2024/
│   └── ...
└── favorites/  (symlinks to originals)`}
          </pre>
        </div>
      </section>

      {result && (
        <section className={`card result-card ${result.success ? 'success' : 'error'}`}>
          <div className="result-header">
            <CheckCircle size={24} />
            <h3>{result.message}</h3>
          </div>
          <div className="result-stats">
            <div className="stat">
              <span className="stat-value">{result.files_moved}</span>
              <span className="stat-label">Files Moved</span>
            </div>
            <div className="stat">
              <span className="stat-value">{result.files_skipped}</span>
              <span className="stat-label">Files Skipped</span>
            </div>
          </div>
        </section>
      )}

      {preview.length > 0 && (
        <section className="card">
          <h2>Preview: {preview.length} files to move</h2>

          <div className="preview-list">
            <table className="data-table">
              <thead>
                <tr>
                  <th>File</th>
                  <th></th>
                  <th>Destination</th>
                  <th>Date Taken</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 50).map((item, index) => (
                  <tr key={index}>
                    <td>
                      <code title={item.source_path}>
                        {item.source_path.split('/').pop()}
                      </code>
                    </td>
                    <td>
                      <ArrowRight size={16} className="text-muted" />
                    </td>
                    <td>
                      <code>{getDestinationFolder(item.destination_path)}</code>
                    </td>
                    <td>
                      {item.date_taken
                        ? new Date(item.date_taken).toLocaleDateString()
                        : 'Unknown'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {preview.length > 50 && (
              <p className="preview-note">
                Showing first 50 of {preview.length} files...
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
