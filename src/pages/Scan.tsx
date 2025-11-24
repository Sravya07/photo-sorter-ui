import { useState, useEffect, useRef } from 'react';
import {
  FolderSearch,
  Play,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import { startScan, getScanStatus, getScanSessions } from '../services/api';
import type { ScanStatus } from '../types';

export default function Scan() {
  const [folderPath, setFolderPath] = useState('');
  const [includeSubfolders, setIncludeSubfolders] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [currentScan, setCurrentScan] = useState<ScanStatus | null>(null);
  const [sessions, setSessions] = useState<ScanStatus[]>([]);
  const [error, setError] = useState<string | null>(null);
  const pollInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    loadSessions();
    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, []);

  const loadSessions = async () => {
    try {
      const data = await getScanSessions(undefined, 5);
      setSessions(data.sessions);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    }
  };

  const handleStartScan = async () => {
    if (!folderPath.trim()) {
      setError('Please enter a folder path');
      return;
    }

    try {
      setError(null);
      setScanning(true);
      const result = await startScan(folderPath, includeSubfolders);

      if (result.session_id) {
        pollScanStatus(result.session_id);
      } else if (result.status === 'completed') {
        setCurrentScan({
          ...result,
          progress_percent: 100,
          status: 'completed',
        });
        setScanning(false);
        loadSessions();
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start scan';
      setError(errorMessage);
      setScanning(false);
    }
  };

  const pollScanStatus = (sessionId: number) => {
    const poll = async () => {
      try {
        const status = await getScanStatus(sessionId);
        setCurrentScan(status);

        if (status.status === 'completed' || status.status === 'failed') {
          setScanning(false);
          if (pollInterval.current) {
            clearInterval(pollInterval.current);
            pollInterval.current = null;
          }
          loadSessions();
        }
      } catch (err) {
        console.error('Failed to get scan status:', err);
      }
    };

    poll();
    pollInterval.current = setInterval(poll, 1000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={16} className="text-success" />;
      case 'failed':
        return <XCircle size={16} className="text-error" />;
      case 'in_progress':
        return <RefreshCw size={16} className="spinning" />;
      default:
        return <Clock size={16} />;
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>
          <FolderSearch size={28} />
          Scan Photos
        </h1>
        <p>Scan a folder to add photos to your library</p>
      </header>

      <section className="card">
        <h2>Start New Scan</h2>

        <div className="form-group">
          <label htmlFor="folderPath">Folder Path</label>
          <input
            id="folderPath"
            type="text"
            value={folderPath}
            onChange={(e) => setFolderPath(e.target.value)}
            placeholder="/Users/yourname/Pictures"
            disabled={scanning}
          />
        </div>

        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={includeSubfolders}
              onChange={(e) => setIncludeSubfolders(e.target.checked)}
              disabled={scanning}
            />
            Include subfolders
          </label>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button
          onClick={handleStartScan}
          disabled={scanning || !folderPath.trim()}
          className="btn btn-primary"
        >
          {scanning ? (
            <>
              <RefreshCw size={18} className="spinning" />
              Scanning...
            </>
          ) : (
            <>
              <Play size={18} />
              Start Scan
            </>
          )}
        </button>
      </section>

      {currentScan && (
        <section className="card">
          <h2>Current Scan Progress</h2>

          <div className="scan-progress">
            <div className="progress-header">
              <span className="progress-status">
                {getStatusIcon(currentScan.status)}
                {currentScan.status.replace('_', ' ')}
              </span>
              <span className="progress-percent">
                {currentScan.progress_percent.toFixed(1)}%
              </span>
            </div>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${currentScan.progress_percent}%` }}
              />
            </div>

            <div className="progress-details">
              <div>
                <strong>Processed:</strong> {currentScan.processed_files.toLocaleString()} /{' '}
                {currentScan.total_files.toLocaleString()}
              </div>
              {currentScan.failed_files > 0 && (
                <div className="text-error">
                  <strong>Failed:</strong> {currentScan.failed_files}
                </div>
              )}
              {currentScan.last_processed_file && (
                <div className="last-file">
                  <strong>Last file:</strong>{' '}
                  <code>{currentScan.last_processed_file.split('/').pop()}</code>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {sessions.length > 0 && (
        <section className="card">
          <h2>Recent Scans</h2>

          <table className="data-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Folder</th>
                <th>Files</th>
                <th>Started</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.session_id}>
                  <td>
                    <span className="status-badge">
                      {getStatusIcon(session.status)}
                      {session.status}
                    </span>
                  </td>
                  <td>
                    <code title={session.folder_path}>
                      {session.folder_path.split('/').slice(-2).join('/')}
                    </code>
                  </td>
                  <td>
                    {session.processed_files.toLocaleString()} / {session.total_files.toLocaleString()}
                  </td>
                  <td>{new Date(session.started_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
