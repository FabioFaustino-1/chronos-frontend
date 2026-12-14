import { Link } from 'react-router-dom';
import ChronosLogo from '../components/ChronosLogo';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: 'folder_managed',
      title: 'Project & Folder Organization',
      desc: 'Group services, APIs, and frontend apps into structured folders inside your personal workspace.',
      accent: 'text-chronos-orange',
    },
    {
      icon: 'api',
      title: 'Real-Time API Testing',
      desc: 'Build, save, and execute live HTTP requests with latency telemetry, status inspection, and history.',
      accent: 'text-cyan-accent',
    },
    {
      icon: 'account_tree',
      title: 'Software Architecture Modeling',
      desc: 'Map components, databases, gateways, and protocol dependencies in an interactive workspace.',
      accent: 'text-on-success-container',
    },
    {
      icon: 'science',
      title: 'Impact Simulations',
      desc: 'Model hypothetical caching, scaling, or gateway changes and compare estimated latency and risk.',
      accent: 'text-on-warning-container',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-deep-navy text-text-primary">
      <header className="sticky top-0 z-30 h-14 bg-panel/95 border-b border-border-subtle px-gutter-xl">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-gutter-lg">
          <Link to="/" className="flex items-center">
            <ChronosLogo size={26} />
          </Link>

          <nav className="hidden md:flex items-center gap-gutter-xl text-body-md text-text-secondary">
            <a href="#features" className="hover:text-text-primary transition-colors">
              Platform
            </a>
            <a href="#workflow" className="hover:text-text-primary transition-colors">
              Workflow
            </a>
            <a href="#plans" className="hover:text-text-primary transition-colors">
              Free Plan
            </a>
          </nav>

          <div className="flex items-center gap-gutter-md">
            {isAuthenticated ? (
              <Link
                to="/projects"
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-xs rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg transition-colors"
              >
                <span>Open Workspace</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-gutter-md py-gutter-xs rounded border border-border-strong bg-panel-elevated hover:bg-neutral-container text-label-lg text-text-primary transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-gutter-lg py-gutter-xs rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg transition-colors"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="telemetry-grid border-b border-border-subtle py-20 px-gutter-xl">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-md py-gutter-xs rounded bg-secondary-container border border-cyan-accent/30">
                <span className="w-2 h-2 rounded-full bg-cyan-accent" />
                <span className="font-mono text-mono-xs text-on-secondary-container">
                  CHRONOS WORKSPACE · SOFTWARE LIFECYCLE PLATFORM
                </span>
              </div>

              <h1 className="font-headline text-4xl sm:text-5xl font-bold tracking-tight text-text-primary leading-tight">
                Organize, test, and architect your software projects in one place.
              </h1>

              <p className="text-base text-text-secondary max-w-2xl leading-relaxed">
                Chronos gives engineering teams and solo developers a unified control plane for project folders,
                real-time HTTP API testing, software architecture graphs, impact simulations, and chronological audit logs.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                <Link
                  to={isAuthenticated ? '/projects' : '/register'}
                  className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg transition-colors"
                >
                  <span>{isAuthenticated ? 'Go to My Projects' : 'Create Free Workspace'}</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-panel border border-border-strong hover:bg-panel-elevated text-text-primary font-label text-label-lg transition-colors"
                >
                  <span>Sign In</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 bg-panel border border-border-strong rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
              <div className="flex items-center justify-between pb-gutter-sm border-b border-border-subtle">
                <span className="font-mono text-mono-xs text-text-muted">LIVE TELEMETRY PREVIEW</span>
                <span className="font-mono text-mono-xs px-gutter-sm py-0.5 rounded bg-success-container text-on-success-container">
                  200 OK · 42 ms
                </span>
              </div>
              <div className="bg-surface-input border border-border-subtle rounded p-gutter-md font-mono text-mono-sm text-text-secondary space-y-2">
                <div className="flex items-center gap-gutter-sm">
                  <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container text-mono-xs">
                    GET
                  </span>
                  <span className="text-text-primary truncate">/api/projects/overview</span>
                </div>
                <div className="text-mono-xs text-text-muted">
                  {'{ "status": "ACTIVE", "components": 4, "endpoints": 12, "simulations": 2 }'}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm text-center">
                <div className="bg-surface-input border border-border-subtle rounded p-gutter-sm">
                  <div className="text-label-sm text-text-muted">Plan</div>
                  <div className="font-mono text-mono-sm text-chronos-orange mt-1">FREE</div>
                </div>
                <div className="bg-surface-input border border-border-subtle rounded p-gutter-sm">
                  <div className="text-label-sm text-text-muted">Auth</div>
                  <div className="font-mono text-mono-sm text-cyan-accent mt-1">JWT</div>
                </div>
                <div className="bg-surface-input border border-border-subtle rounded p-gutter-sm">
                  <div className="text-label-sm text-text-muted">Storage</div>
                  <div className="font-mono text-mono-sm text-on-success-container mt-1">PostgreSQL</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="max-w-6xl mx-auto py-16 px-gutter-xl flex flex-col gap-gutter-xl">
          <div>
            <h2 className="font-headline text-headline-lg text-text-primary">Core Capabilities</h2>
            <p className="text-body-md text-text-secondary mt-gutter-xs">
              Everything included in the Chronos MVP workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {features.map((f) => (
              <div key={f.title} className="bg-panel border border-border-subtle rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                <span className={`material-symbols-outlined text-[24px] ${f.accent}`}>{f.icon}</span>
                <h3 className="text-title-sm text-text-primary">{f.title}</h3>
                <p className="text-body-sm text-text-secondary leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="plans" className="border-t border-border-subtle bg-panel/40 py-14 px-gutter-xl">
          <div className="max-w-4xl mx-auto bg-panel border border-border-strong rounded-lg p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-xs text-chronos-orange uppercase">Starter Tier</span>
              <h2 className="font-headline text-headline-lg text-text-primary">Free Personal Workspace</h2>
              <p className="text-body-md text-text-secondary">
                Up to 10 projects, 10 folders, 50 API endpoints per project, architecture modeling, and simulations.
              </p>
            </div>
            <Link
              to="/register"
              className="px-gutter-xl py-gutter-md rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg transition-colors"
            >
              Start Free Now
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
