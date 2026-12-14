import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ProjectLayout from '../components/ProjectLayout';
import apiClient, { getApiErrorMessage } from '../api/client';

export default function SimulationsPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [simulations, setSimulations] = useState([]);
  const [form, setForm] = useState({
    name: 'Add authentication caching',
    targetComponents: 'Auth Service, Backend API',
    parameters: 'TTL: 300s · 85% cache hit ratio',
    description: 'Introduce Redis-backed JWT validation cache between Backend API and Auth Service.',
  });
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [overviewRes, simsRes] = await Promise.all([
        apiClient.get(`/projects/${projectId}/overview`),
        apiClient.get(`/projects/${projectId}/simulations`),
      ]);
      setProject(overviewRes.data.project);
      setSimulations(simsRes.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load simulations'));
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRun = async (e) => {
    e.preventDefault();
    setRunning(true);
    setError('');
    try {
      await apiClient.post(`/projects/${projectId}/simulations`, form);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to run simulation'));
    } finally {
      setRunning(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/projects/${projectId}/simulations/${id}`);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete simulation'));
    }
  };

  return (
    <ProjectLayout
      project={project}
      pageTitle="Simulations"
      headerBadge={
        <span className="font-mono text-mono-xs px-gutter-md py-gutter-xs rounded bg-warning-container text-on-warning-container border border-warning/30">
          Simulated Estimates Only
        </span>
      }
    >
      {error && (
        <div className="px-gutter-lg py-gutter-md rounded bg-error-container border border-error/40 text-on-error-container text-body-md">
          {error}
        </div>
      )}

      {/* Scenario Creation Panel */}
      <section className="bg-panel border border-border-subtle rounded-lg p-gutter-xl">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-border-subtle mb-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-md text-text-primary">Create Hypothetical Scenario</h1>
            <p className="text-body-sm text-text-secondary">
              Model proposed architectural or API changes and estimate downstream impact before implementation.
            </p>
          </div>
          <span className="font-mono text-mono-xs text-text-muted">
            Target: {project?.name || 'Project'} ({project?.version || 'v1.0.0'})
          </span>
        </div>

        <form onSubmit={handleRun} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
          <label className="md:col-span-4 flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary">Scenario Name</span>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
            />
          </label>
          <label className="md:col-span-4 flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary">Components Affected</span>
            <input
              type="text"
              value={form.targetComponents}
              onChange={(e) => setForm({ ...form, targetComponents: e.target.value })}
              className="px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
            />
          </label>
          <label className="md:col-span-4 flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary">Parameters & Assumptions</span>
            <input
              type="text"
              value={form.parameters}
              onChange={(e) => setForm({ ...form, parameters: e.target.value })}
              className="px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm focus:border-chronos-orange focus:outline-none"
            />
          </label>
          <label className="md:col-span-9 flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary">Proposed Change & Description</span>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
            />
          </label>
          <div className="md:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={running}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-xs rounded bg-chronos-orange hover:bg-chronos-orange-hover disabled:opacity-60 text-on-primary font-label cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">play_arrow</span>
              <span className="text-label-lg">{running ? 'Simulating...' : 'Run Simulation'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Scenario Comparison */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 className="text-title-sm text-text-primary">Scenario Comparison (Simulated Estimates)</h2>
          <span className="text-body-sm text-on-warning-container">
            Results are modeled heuristic estimates, not production benchmarks.
          </span>
        </div>

        {simulations.length === 0 ? (
          <div className="bg-panel border border-border-subtle rounded-lg p-gutter-xl text-center text-text-muted">
            No simulation scenarios run yet. Create one above to estimate latency, throughput, and risk.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {simulations.map((sim) => (
              <div
                key={sim.id}
                className="bg-panel border border-cyan-accent/50 rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-headline text-headline-md text-text-primary">{sim.name}</h3>
                    <button
                      type="button"
                      onClick={() => handleDelete(sim.id)}
                      className="text-text-muted hover:text-error cursor-pointer"
                      title="Delete simulation"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                  <div className="font-mono text-mono-xs text-cyan-accent mt-1">{sim.targetComponents}</div>
                  <p className="text-body-sm text-text-secondary mt-gutter-sm">{sim.description}</p>
                </div>

                <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-md border-t border-border-subtle text-center">
                  <div className="bg-surface-input rounded p-gutter-sm">
                    <div className="text-label-sm text-text-muted">Latency</div>
                    <div
                      className={`font-mono text-mono-sm font-bold ${
                        sim.estimatedLatencyDeltaPct <= 0 ? 'text-on-success-container' : 'text-on-warning-container'
                      }`}
                    >
                      {sim.estimatedLatencyDeltaPct > 0 ? '+' : ''}
                      {sim.estimatedLatencyDeltaPct}%
                    </div>
                  </div>
                  <div className="bg-surface-input rounded p-gutter-sm">
                    <div className="text-label-sm text-text-muted">Throughput</div>
                    <div className="font-mono text-mono-sm font-bold text-cyan-accent">
                      {sim.estimatedThroughputDeltaPct > 0 ? '+' : ''}
                      {sim.estimatedThroughputDeltaPct}%
                    </div>
                  </div>
                  <div className="bg-surface-input rounded p-gutter-sm">
                    <div className="text-label-sm text-text-muted">Risk</div>
                    <div className="font-mono text-mono-sm font-bold text-on-warning-container">
                      {sim.estimatedRiskLevel}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </ProjectLayout>
  );
}
