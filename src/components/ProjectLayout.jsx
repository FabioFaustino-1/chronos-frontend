import { Link, NavLink, useParams } from 'react-router-dom';
import ChronosLogo from './ChronosLogo';
import { useAuth } from '../context/AuthContext';

export default function ProjectLayout({ project, pageTitle, headerBadge, children }) {
  const { projectId } = useParams();
  const { user, workspace } = useAuth();

  const navItems = [
    { to: `/projects/${projectId}/overview`, icon: 'overview', label: 'Project Overview' },
    { to: `/projects/${projectId}/architecture`, icon: 'account_tree', label: 'Architecture' },
    { to: `/projects/${projectId}/api-testing`, icon: 'api', label: 'API Testing' },
    { to: `/projects/${projectId}/simulations`, icon: 'science', label: 'Simulations' },
    { to: `/projects/${projectId}/history`, icon: 'history', label: 'History' },
  ];

  const planName = workspace?.plan?.name || 'Free Plan';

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

          <div className="p-gutter-md border-b border-border-subtle flex flex-col gap-gutter-sm">
            <Link
              to="/projects"
              className="inline-flex items-center gap-gutter-xs text-body-sm text-text-secondary hover:text-chronos-orange transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>My Projects</span>
            </Link>
            <div className="px-gutter-sm py-gutter-xs rounded bg-surface-input border border-border-subtle">
              <div className="text-label-sm text-text-muted uppercase">Active Project</div>
              <div className="text-label-lg text-text-primary truncate">{project?.name || 'Loading...'}</div>
            </div>
          </div>

          <nav aria-label="Project navigation" className="p-gutter-md flex flex-col gap-gutter-xs">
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

            <div className="my-gutter-xs border-t border-border-subtle" />

            <Link
              to="/integrations"
              className="flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded border border-transparent text-text-secondary hover:bg-panel-elevated/60 hover:text-text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">extension</span>
              <span className="text-label-lg">Integrations</span>
            </Link>
            <Link
              to="/settings"
              className="flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded border border-transparent text-text-secondary hover:bg-panel-elevated/60 hover:text-text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">settings</span>
              <span className="text-label-lg">Settings</span>
            </Link>
          </nav>
        </div>

        <div className="p-gutter-md border-t border-border-subtle">
          <Link
            to="/profile"
            className="flex items-center gap-gutter-md p-gutter-sm rounded hover:bg-panel-elevated transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary-container border border-chronos-orange/50 flex items-center justify-center shrink-0">
              <span className="text-label-sm text-on-primary-container">{user?.avatarInitials || 'CH'}</span>
            </div>
            <div className="min-w-0">
              <div className="text-label-lg text-text-primary truncate">{user?.fullName || 'User'}</div>
              <div className="font-mono text-mono-xs text-chronos-orange">{planName}</div>
            </div>
          </Link>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-panel border-b border-border-subtle px-gutter-xl flex items-center justify-between gap-gutter-lg">
          <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-sm min-w-0">
            <ol className="flex items-center gap-gutter-sm text-body-sm text-text-muted">
              <li>
                <Link to="/projects" className="hover:text-text-primary">
                  My Projects
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to={`/projects/${projectId}/overview`} className="text-text-secondary hover:text-text-primary truncate">
                  {project?.name || 'Project'}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">
                <span className="text-label-lg text-text-primary">{pageTitle}</span>
              </li>
            </ol>
          </nav>

          <div className="flex items-center gap-gutter-md shrink-0">
            {headerBadge}
            {project?.baseUrl && (
              <div className="hidden sm:inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle">
                <span className="inline-block w-2 h-2 rounded-full bg-success" />
                <span className="font-mono text-mono-xs text-on-success-container">{project.environment || 'DEV'}</span>
                <span className="text-border-strong">|</span>
                <span className="font-mono text-mono-xs text-text-secondary max-w-[200px] truncate">{project.baseUrl}</span>
              </div>
            )}
            <Link
              to="/profile"
              aria-label="User profile"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-panel-elevated hover:bg-neutral-container border border-border-strong text-text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">person</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-gutter-xl max-w-[1440px] w-full mx-auto flex flex-col gap-section">
          {children}
        </main>
      </div>
    </div>
  );
}
