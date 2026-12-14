import { Link, NavLink, useNavigate } from 'react-router-dom';
import ChronosLogo from './ChronosLogo';
import { useAuth } from '../context/AuthContext';

export default function AccountLayout({ pageTitle, children }) {
  const { user, workspace, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/profile', icon: 'person', label: 'User Profile' },
    { to: '/settings', icon: 'settings', label: 'General Settings' },
    { to: '/integrations', icon: 'extension', label: 'Integrations' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-deep-navy text-text-primary">
      <aside className="w-56 shrink-0 bg-panel border-r border-border-subtle flex flex-col justify-between">
        <div>
          <div className="h-14 px-gutter-lg border-b border-border-subtle flex items-center justify-between">
            <Link to="/projects" className="flex items-center">
              <ChronosLogo size={24} />
            </Link>
            <span className="font-mono text-mono-xs text-text-muted">MVP</span>
          </div>

          <div className="p-gutter-md border-b border-border-subtle">
            <Link
              to="/projects"
              className="inline-flex items-center gap-gutter-xs text-body-sm text-text-secondary hover:text-chronos-orange transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>My Projects</span>
            </Link>
          </div>

          <nav aria-label="Account navigation" className="p-gutter-md flex flex-col gap-gutter-xs">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded border transition-colors ${
                    isActive
                      ? 'bg-panel-elevated border-border-strong text-text-primary'
                      : 'border-transparent text-text-secondary hover:bg-panel-elevated/60 hover:text-text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`material-symbols-outlined text-[18px] ${isActive ? 'text-chronos-orange' : ''}`}>
                      {item.icon}
                    </span>
                    <span className="text-label-lg">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-gutter-md border-t border-border-subtle flex flex-col gap-gutter-sm">
          <Link
            to="/profile"
            className="flex items-center gap-gutter-md p-gutter-sm rounded hover:bg-panel-elevated transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary-container border border-chronos-orange/50 flex items-center justify-center shrink-0">
              <span className="text-label-sm text-on-primary-container">{user?.avatarInitials || 'CH'}</span>
            </div>
            <div className="min-w-0">
              <div className="text-label-lg text-text-primary truncate">{user?.fullName || 'User'}</div>
              <div className="font-mono text-mono-xs text-chronos-orange">{workspace?.plan?.name || 'Free Plan'}</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-surface-input hover:bg-error-container border border-border-subtle text-text-secondary hover:text-on-error-container text-label-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-panel border-b border-border-subtle px-gutter-xl flex items-center justify-between gap-gutter-lg">
          <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-sm">
            <ol className="flex items-center gap-gutter-sm text-body-sm text-text-muted">
              <li>
                <Link to="/projects" className="hover:text-text-primary">
                  My Projects
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-text-secondary">Account</li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-label-lg text-text-primary">
                {pageTitle}
              </li>
            </ol>
          </nav>

          <Link
            to="/projects"
            className="px-gutter-md py-gutter-xs rounded bg-panel-elevated hover:bg-neutral-container border border-border-strong text-label-sm text-text-primary transition-colors"
          >
            Back to Workspace
          </Link>
        </header>

        <main className="flex-1 p-gutter-xl max-w-5xl w-full mx-auto flex flex-col gap-section">
          {children}
        </main>
      </div>
    </div>
  );
}
