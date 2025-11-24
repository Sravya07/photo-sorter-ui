import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Images,
  Heart,
  FolderCheck,
  Copy,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { getStats } from '../services/api';
import type { Stats } from '../types';

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await getStats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError('Failed to load stats. Make sure the API server is running.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">Loading stats...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadStats} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your photo library</p>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Images size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats?.total_files.toLocaleString() ?? 0}</span>
            <span className="stat-label">Total Photos</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Heart size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats?.total_favorites.toLocaleString() ?? 0}</span>
            <span className="stat-label">Favorites</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FolderCheck size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats?.organized_files.toLocaleString() ?? 0}</span>
            <span className="stat-label">Organized</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Copy size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats?.pending_duplicate_groups ?? 0}</span>
            <span className="stat-label">Duplicate Groups</span>
          </div>
        </div>

        {stats?.year_range.min && stats?.year_range.max && (
          <div className="stat-card wide">
            <div className="stat-icon">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <span className="stat-value">
                {stats.year_range.min} - {stats.year_range.max}
              </span>
              <span className="stat-label">Year Range</span>
            </div>
          </div>
        )}
      </div>

      <section className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-cards">
          <Link to="/scan" className="action-card">
            <h3>Scan Photos</h3>
            <p>Scan a folder to add photos to your library</p>
            <ArrowRight size={20} />
          </Link>

          <Link to="/browse" className="action-card">
            <h3>Browse by Date</h3>
            <p>View photos organized by when they were taken</p>
            <ArrowRight size={20} />
          </Link>

          <Link to="/duplicates" className="action-card">
            <h3>Find Duplicates</h3>
            <p>Identify and manage duplicate photos</p>
            <ArrowRight size={20} />
          </Link>

          <Link to="/organize" className="action-card">
            <h3>Organize Photos</h3>
            <p>Sort photos into Year/Month folders</p>
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}
