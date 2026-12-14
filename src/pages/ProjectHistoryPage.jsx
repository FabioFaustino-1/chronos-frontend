import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ProjectLayout from '../components/ProjectLayout';
import apiClient, { getApiErrorMessage } from '../api/client';

const CATEGORIES = [
  { key: 'ALL', label: 'All events' },
  { key: 'API_TEST', label: 'API tests' },
  { key: 'SIMULATION', label: 'Simulations' },
  { key: 'ARCHITECTURE', label: 'Architecture changes' },
  { key: 'IMPLEMENTATION', label: 'Implementations' },
];

export default function ProjectHistoryPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [activities, setActivities] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [overviewRes, actRes] = await Promise.all([
        apiClient.get(`/projects/${projectId}/overview`),
        apiClient.get(`/projects/${projectId}/activities`, {
          params: category === 'ALL' ? {} : { category },
        }),
      ]);
      setProject(overviewRes.data.project);
      setActivities(actRes.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load project history'));
    }
  }, [projectId, category]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <ProjectLayout
      project={project}
      pageTitle="History"
      headerBadge={<span className="font-mono text-mono-xs text-text-muted">Chronological Audit Log</span>}
    >
      {error && (
        <div className="px-gutter-lg py-gutter-md rounded bg-error-container border border-error/40 text-on-error-container text-body-md">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h1 className="font-headline text-headline-lg text-text-primary">Project Evolution Timeline</h1>

        <div className="flex flex-wrap items-center gap-gutter-xs">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm cursor-pointer transition-colors ${
                category === c.key
                  ? 'bg-chronos-orange text-on-primary'
                  : 'bg-panel border border-border-subtle text-text-secondary hover:text-text-primary'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-panel border border-border-subtle rounded-lg p-gutter-xl">
        {activities.length === 0 ? (
          <p className="text-body-sm text-text-muted text-center py-gutter-lg">
            No events recorded for this filter yet.
          </p>
        ) : (
          <ol className="relative border-l border-border-strong ml-gutter-md flex flex-col gap-gutter-lg">
            {activities.map((act) => {
              const dotColor =
                act.status === 'SUCCESS'
                  ? 'bg-success'
                  : act.status === 'ERROR'
                  ? 'bg-error'
                  : 'bg-cyan-accent';
              return (
                <li key={act.id} className="pl-gutter-xl relative">
                  <span className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ${dotColor}`} />
                  <div className="bg-surface-input border border-border-subtle rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                    <div>
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-mono text-mono-xs px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container">
                          {act.category}
                        </span>
                        <span className="text-title-sm text-text-primary">{act.title}</span>
                      </div>
                      {act.details && <p className="text-body-sm text-text-secondary mt-1">{act.details}</p>}
                    </div>
                    <span className="font-mono text-mono-xs text-text-muted">
                      {act.createdAt?.replace('T', ' ').slice(0, 19)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </ProjectLayout>
  );
}
