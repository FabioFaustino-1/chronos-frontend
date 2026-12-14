import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ProjectLayout from '../components/ProjectLayout';
import apiClient, { getApiErrorMessage } from '../api/client';

export default function ApiTestingPage() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [endpoints, setEndpoints] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [selectedEndpointId, setSelectedEndpointId] = useState(null);

  const [name, setName] = useState('Health Check');
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('https://httpbin.org/get');
  const [headersJson, setHeadersJson] = useState('{\n  "Accept": "application/json"\n}');
  const [bodyContent, setBodyContent] = useState('');

  const [lastResult, setLastResult] = useState(null);
  const [executing, setExecuting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadWorkspace = useCallback(async () => {
    try {
      const [overviewRes, endpointsRes, executionsRes] = await Promise.all([
        apiClient.get(`/projects/${projectId}/overview`),
        apiClient.get(`/projects/${projectId}/endpoints`),
        apiClient.get(`/projects/${projectId}/executions`),
      ]);
      setProject(overviewRes.data.project);
      setEndpoints(endpointsRes.data);
      setExecutions(executionsRes.data);
      if (executionsRes.data.length > 0 && !lastResult) {
        setLastResult(executionsRes.data[0]);
      }
      if (overviewRes.data.project?.baseUrl && url === 'https://httpbin.org/get') {
        setUrl(overviewRes.data.project.baseUrl);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load API testing workspace'));
    }
  }, [projectId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleSelectEndpoint = (ep) => {
    setSelectedEndpointId(ep.id);
    setName(ep.name);
    setMethod(ep.method);
    setUrl(ep.url);
    setHeadersJson(ep.headersJson || '{}');
    setBodyContent(ep.bodyContent || '');
  };

  const handleSaveEndpoint = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await apiClient.post(`/projects/${projectId}/endpoints`, {
        name: name || `${method} Request`,
        method,
        url,
        headersJson,
        bodyType: bodyContent.trim() ? 'JSON' : 'NONE',
        bodyContent,
      });
      setSelectedEndpointId(data.id);
      await loadWorkspace();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save endpoint'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEndpoint = async (endpointId) => {
    try {
      await apiClient.delete(`/projects/${projectId}/endpoints/${endpointId}`);
      if (selectedEndpointId === endpointId) setSelectedEndpointId(null);
      await loadWorkspace();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete endpoint'));
    }
  };

  const handleExecute = async (e) => {
    e.preventDefault();
    setExecuting(true);
    setError('');
    try {
      const { data } = await apiClient.post(`/projects/${projectId}/endpoints/execute`, {
        endpointId: selectedEndpointId,
        method,
        url,
        headersJson,
        bodyContent,
      });
      setLastResult(data);
      await loadWorkspace();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to execute HTTP request'));
    } finally {
      setExecuting(false);
    }
  };

  return (
    <ProjectLayout project={project} pageTitle="API Testing">
      {error && (
        <div className="px-gutter-lg py-gutter-md rounded bg-error-container border border-error/40 text-on-error-container text-body-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Saved Endpoints Sidebar */}
        <section className="lg:col-span-4 bg-panel border border-border-subtle rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between pb-gutter-sm border-b border-border-subtle">
            <h2 className="text-title-sm text-text-primary">Saved Endpoints ({endpoints.length})</h2>
            <button
              type="button"
              onClick={() => {
                setSelectedEndpointId(null);
                setName('New Request');
                setMethod('GET');
                setBodyContent('');
              }}
              className="text-label-sm text-cyan-accent hover:underline cursor-pointer"
            >
              + New
            </button>
          </div>

          {endpoints.length === 0 ? (
            <p className="text-body-sm text-text-muted">
              No saved endpoints yet. Configure a request on the right and click Save.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-xs">
              {endpoints.map((ep) => (
                <div
                  key={ep.id}
                  onClick={() => handleSelectEndpoint(ep)}
                  className={`group flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded border cursor-pointer transition-colors ${
                    selectedEndpointId === ep.id
                      ? 'bg-panel-elevated border-chronos-orange'
                      : 'bg-surface-input border-border-subtle hover:border-border-strong'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-xs px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container">
                        {ep.method}
                      </span>
                      <span className="text-label-lg text-text-primary truncate">{ep.name}</span>
                    </div>
                    <div className="font-mono text-mono-xs text-text-muted truncate mt-0.5">{ep.url}</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteEndpoint(ep.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-error cursor-pointer"
                    title="Delete endpoint"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Recent Executions */}
          <div className="pt-gutter-md border-t border-border-subtle">
            <h3 className="text-label-sm text-text-muted uppercase mb-gutter-sm">Recent Runs</h3>
            <div className="flex flex-col gap-gutter-xs max-h-56 overflow-y-auto">
              {executions.slice(0, 8).map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setLastResult(ex)}
                  className="text-left flex items-center justify-between gap-2 px-gutter-sm py-1.5 rounded bg-surface-input hover:bg-panel-elevated border border-border-subtle cursor-pointer"
                >
                  <span className="font-mono text-mono-xs text-text-secondary truncate">
                    {ex.method} {ex.url}
                  </span>
                  <span
                    className={`font-mono text-mono-xs shrink-0 ${
                      ex.success ? 'text-on-success-container' : 'text-on-error-container'
                    }`}
                  >
                    {ex.statusCode || 'ERR'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Request Builder + Response Viewer */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <form onSubmit={handleExecute} className="bg-panel border border-border-subtle rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Endpoint name"
                className="px-gutter-md py-1.5 rounded bg-surface-input border border-border-subtle text-text-primary text-title-sm focus:border-chronos-orange focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveEndpoint}
                disabled={saving}
                className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded bg-panel-elevated hover:bg-neutral-container border border-border-strong text-label-sm text-text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">save</span>
                <span>{saving ? 'Saving...' : 'Save Endpoint'}</span>
              </button>
            </div>

            <div className="flex gap-gutter-sm">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-strong text-chronos-orange font-mono text-mono-sm focus:border-chronos-orange focus:outline-none"
              >
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com/v1/resource"
                className="flex-1 px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm focus:border-chronos-orange focus:outline-none"
              />
              <button
                type="submit"
                disabled={executing}
                className="inline-flex items-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover disabled:opacity-60 text-on-primary font-label text-label-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>{executing ? 'Sending...' : 'Send'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Headers (JSON)</span>
                <textarea
                  rows={4}
                  value={headersJson}
                  onChange={(e) => setHeadersJson(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-xs focus:border-chronos-orange focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Request Body (JSON)</span>
                <textarea
                  rows={4}
                  value={bodyContent}
                  onChange={(e) => setBodyContent(e.target.value)}
                  placeholder='{"key": "value"}'
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-xs focus:border-chronos-orange focus:outline-none"
                />
              </label>
            </div>
          </form>

          {/* Response Viewer */}
          <section className="bg-panel border border-border-subtle rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-border-subtle">
              <h2 className="text-title-sm text-text-primary">Response</h2>
              {lastResult && (
                <div className="flex items-center gap-gutter-md font-mono text-mono-xs">
                  <span
                    className={`px-2 py-0.5 rounded ${
                      lastResult.success
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {lastResult.statusCode ? `HTTP ${lastResult.statusCode}` : 'REQUEST FAILED'}
                  </span>
                  <span className="text-text-secondary">{lastResult.responseTimeMs} ms</span>
                  {lastResult.responseSizeBytes != null && (
                    <span className="text-text-muted">{lastResult.responseSizeBytes} bytes</span>
                  )}
                </div>
              )}
            </div>

            {!lastResult ? (
              <p className="text-body-sm text-text-muted py-gutter-lg text-center">
                Send an HTTP request to inspect live status, latency, headers, and response body.
              </p>
            ) : lastResult.errorMessage ? (
              <div className="p-gutter-md rounded bg-error-container/50 border border-error/30 font-mono text-mono-xs text-on-error-container">
                {lastResult.errorMessage}
              </div>
            ) : (
              <pre className="p-gutter-md rounded bg-surface-input border border-border-subtle font-mono text-mono-xs text-text-primary overflow-x-auto max-h-[380px]">
                {lastResult.responseBody || '(empty response body)'}
              </pre>
            )}
          </section>
        </div>
      </div>
    </ProjectLayout>
  );
}
