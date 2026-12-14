import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProjectLayout from '../components/ProjectLayout';
import apiClient, { getApiErrorMessage } from '../api/client';

export default function ProjectOverviewPage() {
  const { projectId } = useParams();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get(`/projects/${projectId}/overview`);
      setOverview(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load project overview'));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const project = overview?.project;

  return (
    <ProjectLayout project={project} pageTitle="Project Overview">
      {error && (
        <div className="px-gutter-lg py-gutter-md rounded bg-error-container border border-error/40 text-on-error-container text-body-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-panel border border-border-subtle rounded-lg p-gutter-xl text-text-secondary">
          Loading project overview...
        </div>
      ) : overview && (
        <>
          {/* Project Identity Metadata Card */}
          <section className="bg-panel border border-border-subtle rounded-lg p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <h1 className="font-headline text-headline-lg text-text-primary">{project.name}</h1>
                <span className="font-mono text-mono-xs px-gutter-sm py-0.5 rounded bg-secondary-container text-on-secondary-container">
                  {project.version}
                </span>
                <span className="font-mono text-mono-xs px-gutter-sm py-0.5 rounded bg-success-container text-on-success-container border border-success/30">
                  {project.status} · {project.environment}
                </span>
              </div>
              <p className="text-body-md text-text-secondary">
                {project.description || 'No project description configured.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xl">
              <div>
                <div className="text-label-sm text-text-muted">Created</div>
                <div className="font-mono text-mono-sm text-text-secondary tabular-nums">
                  {project.createdAt?.slice(0, 10)}
                </div>
              </div>
              <div>
                <div className="text-label-sm text-text-muted">Last Updated</div>
                <div className="font-mono text-mono-sm text-text-primary tabular-nums">
                  {project.updatedAt?.replace('T', ' ').slice(0, 16)}
                </div>
              </div>
              <Link
                to={`/projects/${projectId}/api-testing`}
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                <span className="text-label-lg">Open API Testing</span>
              </Link>
            </div>
          </section>

          {/* 6 Summary Indicators */}
          <section aria-label="Project metrics" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-md">
              <div className="text-label-sm text-text-muted">Components</div>
              <div className="font-headline text-headline-lg text-text-primary tabular-nums mt-gutter-xs">
                {overview.componentsCount}
              </div>
            </div>
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-md">
              <div className="text-label-sm text-text-muted">API Test Cases</div>
              <div className="font-headline text-headline-lg text-cyan-accent tabular-nums mt-gutter-xs">
                {overview.endpointsCount}
              </div>
            </div>
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-md">
              <div className="text-label-sm text-text-muted">Total Executions</div>
              <div className="font-headline text-headline-lg text-text-primary tabular-nums mt-gutter-xs">
                {overview.totalExecutions}
              </div>
            </div>
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-md">
              <div className="text-label-sm text-text-muted">Successful</div>
              <div className="font-headline text-headline-lg text-on-success-container tabular-nums mt-gutter-xs">
                {overview.successfulExecutions}
              </div>
            </div>
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-md">
              <div className="text-label-sm text-text-muted">Failed</div>
              <div className="font-headline text-headline-lg text-on-error-container tabular-nums mt-gutter-xs">
                {overview.failedExecutions}
              </div>
            </div>
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-md">
              <div className="text-label-sm text-text-muted">Simulations</div>
              <div className="font-headline text-headline-lg text-on-warning-container tabular-nums mt-gutter-xs">
                {overview.simulationsCount}
              </div>
            </div>
          </section>

          {/* Recent Executions + Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <section className="lg:col-span-7 bg-panel border border-border-subtle rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between pb-gutter-sm border-b border-border-subtle">
                <h2 className="text-title-sm text-text-primary">Recent API Executions</h2>
                <Link to={`/projects/${projectId}/api-testing`} className="text-body-sm text-cyan-accent hover:underline">
                  Run tests
                </Link>
              </div>
              {overview.recentExecutions.length === 0 ? (
                <p className="text-body-sm text-text-muted py-gutter-md">
                  No API requests executed yet. Open API Testing to send your first request.
                </p>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {overview.recentExecutions.map((ex) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle"
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span className="font-mono text-mono-xs px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container">
                          {ex.method}
                        </span>
                        <span className="font-mono text-mono-xs text-text-primary truncate">{ex.url}</span>
                      </div>
                      <div className="flex items-center gap-gutter-md shrink-0">
                        <span
                          className={`font-mono text-mono-xs px-2 py-0.5 rounded ${
                            ex.success
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-error-container text-on-error-container'
                          }`}
                        >
                          {ex.statusCode || 'ERR'}
                        </span>
                        <span className="font-mono text-mono-xs text-text-muted">{ex.responseTimeMs} ms</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="lg:col-span-5 bg-panel border border-border-subtle rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between pb-gutter-sm border-b border-border-subtle">
                <h2 className="text-title-sm text-text-primary">Recent Activity</h2>
                <Link to={`/projects/${projectId}/history`} className="text-body-sm text-cyan-accent hover:underline">
                  Full timeline
                </Link>
              </div>
              {overview.recentActivities.length === 0 ? (
                <p className="text-body-sm text-text-muted py-gutter-md">No activity recorded yet.</p>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {overview.recentActivities.map((act) => (
                    <div key={act.id} className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-label-sm text-text-primary">{act.title}</span>
                        <span className="font-mono text-mono-xs text-text-muted">{act.category}</span>
                      </div>
                      {act.details && <p className="text-body-sm text-text-secondary mt-0.5 truncate">{act.details}</p>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </ProjectLayout>
  );
}
