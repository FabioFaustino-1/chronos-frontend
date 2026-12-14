import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ProjectLayout from '../components/ProjectLayout';
import apiClient, { getApiErrorMessage } from '../api/client';

export default function SoftwareArchitecturePage() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [components, setComponents] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedComp, setSelectedComp] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [error, setError] = useState('');

  const [showCompModal, setShowCompModal] = useState(false);
  const [compForm, setCompForm] = useState({ name: '', componentType: 'SERVICE', technology: '', description: '' });

  const [showConnModal, setShowConnModal] = useState(false);
  const [connForm, setConnForm] = useState({ sourceComponentId: '', targetComponentId: '', protocol: 'HTTP/REST', label: '' });

  const loadData = useCallback(async () => {
    try {
      const [overviewRes, archRes] = await Promise.all([
        apiClient.get(`/projects/${projectId}/overview`),
        apiClient.get(`/projects/${projectId}/architecture`),
      ]);
      setProject(overviewRes.data.project);
      setComponents(archRes.data.components);
      setConnections(archRes.data.connections);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load architecture'));
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddComponent = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post(`/projects/${projectId}/architecture/components`, compForm);
      setShowCompModal(false);
      setCompForm({ name: '', componentType: 'SERVICE', technology: '', description: '' });
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not add component'));
    }
  };

  const handleDeleteComponent = async (id) => {
    try {
      await apiClient.delete(`/projects/${projectId}/architecture/components/${id}`);
      if (selectedComp?.id === id) setSelectedComp(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete component'));
    }
  };

  const handleAddConnection = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post(`/projects/${projectId}/architecture/connections`, {
        ...connForm,
        sourceComponentId: Number(connForm.sourceComponentId),
        targetComponentId: Number(connForm.targetComponentId),
      });
      setShowConnModal(false);
      setConnForm({ sourceComponentId: '', targetComponentId: '', protocol: 'HTTP/REST', label: '' });
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not add connection'));
    }
  };

  const handleDeleteConnection = async (id) => {
    try {
      await apiClient.delete(`/projects/${projectId}/architecture/connections/${id}`);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete connection'));
    }
  };

  return (
    <ProjectLayout
      project={project}
      pageTitle="Architecture"
      headerBadge={
        <span className="font-mono text-mono-xs px-gutter-md py-gutter-xs rounded bg-secondary-container text-on-secondary-container">
          Interactive Modeling Mode
        </span>
      }
    >
      {error && (
        <div className="px-gutter-lg py-gutter-md rounded bg-error-container border border-error/40 text-on-error-container text-body-md">
          {error}
        </div>
      )}

      {/* Modeling Toolbar */}
      <div className="bg-panel border border-border-subtle rounded-lg px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowCompModal(true)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add_box</span>
            <span className="text-label-sm">Add Component</span>
          </button>
          <button
            type="button"
            disabled={components.length < 2}
            onClick={() => {
              setConnForm({
                sourceComponentId: String(components[0]?.id || ''),
                targetComponentId: String(components[1]?.id || ''),
                protocol: 'HTTP/REST',
                label: '',
              });
              setShowConnModal(true);
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-panel-elevated hover:bg-neutral-container disabled:opacity-50 border border-border-strong text-text-primary font-label cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-cyan-accent">cable</span>
            <span className="text-label-sm">Add Connection</span>
          </button>
          <span className="h-4 w-px bg-border-subtle mx-gutter-xs" />
          <span className="font-mono text-mono-xs text-text-muted">
            {components.length} components · {connections.length} dependencies
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(70, z - 10))}
            className="w-8 h-8 rounded bg-surface-input border border-border-subtle text-text-secondary hover:text-text-primary inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">remove</span>
          </button>
          <span className="font-mono text-mono-xs text-text-primary px-gutter-sm tabular-nums">{zoom}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(130, z + 10))}
            className="w-8 h-8 rounded bg-surface-input border border-border-subtle text-text-secondary hover:text-text-primary inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="ml-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-text-secondary hover:text-text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">fit_screen</span>
            <span className="text-label-sm">Fit</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Canvas */}
        <section className="lg:col-span-8 bg-panel border border-border-subtle rounded-lg overflow-hidden flex flex-col min-h-[480px]">
          <div className="telemetry-grid flex-1 p-gutter-xl overflow-auto">
            {components.length === 0 ? (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center text-center gap-gutter-md">
                <span className="material-symbols-outlined text-[40px] text-text-muted">account_tree</span>
                <div className="text-title-sm text-text-primary">No architecture components yet</div>
                <p className="text-body-sm text-text-secondary max-w-md">
                  Add services, gateways, databases, or queues and connect them to document your system architecture.
                </p>
              </div>
            ) : (
              <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }} className="flex flex-col gap-gutter-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-lg">
                  {components.map((comp) => (
                    <div
                      key={comp.id}
                      onClick={() => setSelectedComp(comp)}
                      className={`bg-panel border rounded-md p-gutter-md cursor-pointer transition-colors ${
                        selectedComp?.id === comp.id
                          ? 'border-chronos-orange bg-panel-elevated'
                          : 'border-border-strong hover:border-cyan-accent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-mono-xs text-cyan-accent uppercase">{comp.componentType}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteComponent(comp.id);
                          }}
                          className="text-text-muted hover:text-error cursor-pointer"
                          title="Delete component"
                        >
                          <span className="material-symbols-outlined text-[15px]">close</span>
                        </button>
                      </div>
                      <div className="text-title-sm text-text-primary mt-gutter-xs">{comp.name}</div>
                      <div className="text-body-sm text-text-muted mt-gutter-xs">{comp.technology || 'Unspecified'}</div>
                    </div>
                  ))}
                </div>

                {connections.length > 0 && (
                  <div className="bg-surface-input/90 border border-border-subtle rounded-lg p-gutter-md">
                    <div className="text-label-sm text-text-muted uppercase mb-gutter-sm">Dependencies</div>
                    <div className="flex flex-col gap-gutter-xs">
                      {connections.map((conn) => (
                        <div key={conn.id} className="flex items-center justify-between text-body-sm px-gutter-sm py-1 rounded bg-panel border border-border-subtle">
                          <div className="flex items-center gap-gutter-sm">
                            <span className="text-text-primary font-bold">{conn.sourceComponentName}</span>
                            <span className="material-symbols-outlined text-[16px] text-cyan-accent">arrow_forward</span>
                            <span className="text-text-primary font-bold">{conn.targetComponentName}</span>
                            <span className="font-mono text-mono-xs px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container">
                              {conn.protocol}
                            </span>
                            {conn.label && <span className="text-text-muted">({conn.label})</span>}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteConnection(conn.id)}
                            className="text-text-muted hover:text-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Properties Inspector */}
        <aside className="lg:col-span-4 bg-panel border border-border-subtle rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="text-title-sm text-text-primary pb-gutter-sm border-b border-border-subtle">
            Component Inspector
          </h2>
          {selectedComp ? (
            <div className="flex flex-col gap-gutter-md">
              <div>
                <div className="text-label-sm text-text-muted uppercase">Name</div>
                <div className="text-headline-md text-text-primary mt-0.5">{selectedComp.name}</div>
              </div>
              <div>
                <div className="text-label-sm text-text-muted uppercase">Type</div>
                <div className="font-mono text-mono-sm text-cyan-accent mt-0.5">{selectedComp.componentType}</div>
              </div>
              <div>
                <div className="text-label-sm text-text-muted uppercase">Technology</div>
                <div className="text-body-md text-text-primary mt-0.5">{selectedComp.technology || '—'}</div>
              </div>
              <div>
                <div className="text-label-sm text-text-muted uppercase">Description</div>
                <div className="text-body-sm text-text-secondary mt-0.5">{selectedComp.description || 'No description.'}</div>
              </div>
            </div>
          ) : (
            <p className="text-body-sm text-text-muted">Select a component on the canvas to inspect its properties.</p>
          )}
        </aside>
      </div>

      {/* Add Component Modal */}
      {showCompModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-gutter-lg">
          <div className="w-full max-w-md bg-panel border border-border-strong rounded-lg p-gutter-xl">
            <h2 className="font-headline text-headline-md text-text-primary">Add Architecture Component</h2>
            <form onSubmit={handleAddComponent} className="mt-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Name</span>
                <input
                  type="text"
                  required
                  value={compForm.name}
                  onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
                  placeholder="e.g. Auth Service"
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary focus:border-chronos-orange focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Type</span>
                  <select
                    value={compForm.componentType}
                    onChange={(e) => setCompForm({ ...compForm, componentType: e.target.value })}
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
                  >
                    <option value="FRONTEND">FRONTEND</option>
                    <option value="GATEWAY">GATEWAY</option>
                    <option value="SERVICE">SERVICE</option>
                    <option value="DATABASE">DATABASE</option>
                    <option value="CACHE">CACHE</option>
                    <option value="QUEUE">QUEUE</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Technology</span>
                  <input
                    type="text"
                    value={compForm.technology}
                    onChange={(e) => setCompForm({ ...compForm, technology: e.target.value })}
                    placeholder="Spring Boot, PostgreSQL..."
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Description</span>
                <input
                  type="text"
                  value={compForm.description}
                  onChange={(e) => setCompForm({ ...compForm, description: e.target.value })}
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
                />
              </label>
              <div className="flex justify-end gap-gutter-sm">
                <button type="button" onClick={() => setShowCompModal(false)} className="px-gutter-lg py-gutter-xs rounded bg-panel-elevated border border-border-subtle text-text-secondary cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-gutter-lg py-gutter-xs rounded bg-chronos-orange text-on-primary font-label cursor-pointer">
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Connection Modal */}
      {showConnModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-gutter-lg">
          <div className="w-full max-w-md bg-panel border border-border-strong rounded-lg p-gutter-xl">
            <h2 className="font-headline text-headline-md text-text-primary">Add Dependency Connection</h2>
            <form onSubmit={handleAddConnection} className="mt-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Source Component</span>
                <select
                  value={connForm.sourceComponentId}
                  onChange={(e) => setConnForm({ ...connForm, sourceComponentId: e.target.value })}
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
                >
                  {components.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Target Component</span>
                <select
                  value={connForm.targetComponentId}
                  onChange={(e) => setConnForm({ ...connForm, targetComponentId: e.target.value })}
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
                >
                  {components.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Protocol</span>
                  <input
                    type="text"
                    value={connForm.protocol}
                    onChange={(e) => setConnForm({ ...connForm, protocol: e.target.value })}
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Label</span>
                  <input
                    type="text"
                    value={connForm.label}
                    onChange={(e) => setConnForm({ ...connForm, label: e.target.value })}
                    placeholder="e.g. Auth check"
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-gutter-sm">
                <button type="button" onClick={() => setShowConnModal(false)} className="px-gutter-lg py-gutter-xs rounded bg-panel-elevated border border-border-subtle text-text-secondary cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-gutter-lg py-gutter-xs rounded bg-chronos-orange text-on-primary font-label cursor-pointer">
                  Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ProjectLayout>
  );
}
