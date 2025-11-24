import { NavLink, Outlet } from 'react-router-dom';
import {
  FolderSearch,
  Images,
  Copy,
  FolderTree,
  BarChart3,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: BarChart3, label: 'Dashboard' },
  { to: '/scan', icon: FolderSearch, label: 'Scan' },
  { to: '/browse', icon: Images, label: 'Browse' },
  { to: '/duplicates', icon: Copy, label: 'Duplicates' },
  { to: '/organize', icon: FolderTree, label: 'Organize' },
];

export default function Layout() {
  return (
    <div className="app-container">
      <nav className="sidebar">
        <div className="sidebar-header">
          <Images size={32} />
          <h1>Photo Sorter</h1>
        </div>
        <ul className="nav-list">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={20} />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
