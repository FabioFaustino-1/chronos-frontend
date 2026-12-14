import { useState, useEffect, useCallback } from 'react';
import AccountLayout from '../components/AccountLayout';
import apiClient, { getApiErrorMessage } from '../api/client';

const PROVIDER_META = {
  GITHUB: {
    title: 'GitHub',
    icon: 'code',
    desc: 'Sync repository metadata and architecture references (MVP configuration preview).',
    placeholder: '@your-github-handle',
  },
  EXTERNAL_API: {
    title: 'External API Gateway',
    icon: 'api',
    desc: 'Configure default staging/production API gateway target for quick tests.',
    placeholder: 'https://api.example.com',
  },
  LOCAL_AGENT: {
    title: 'Local Execution Agent',
    icon: 'terminal',
    desc: 'Register a local runner label for private network API testing.',
    placeholder: 'local-runner-01',
  },
};

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState([]);
  const [labels, setLabels] = useState({});
  const [error, setError] = useState('');

  const loadIntegrations = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/integrations');
      setIntegrations(data);
      const nextLabels = {};
      data.forEach((i) => {
        nextLabels[i.provider] = i.accountLabel || '';
      });
      setLabels(nextLabels);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load integrations'));
    }
  }, []);

  useEffect(() => {
    loadIntegrations();
  }, [loadIntegrations]);

  const toggleIntegration = async (item) => {
    setError('');
    try {
      await apiClient.put(`/integrations/${item.provider}`, {
        connected: !item.connected,
        accountLabel: labels[item.provider] || '',
        configJson: item.configJson || '{}',
      });
      await loadIntegrations();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update integration'));
    }
  };

  return (
    <AccountLayout pageTitle="Integrations">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-text-primary">External Integrations</h1>
          <p className="text-body-md text-text-secondary mt-gutter-xs">
            Manage workspace connections for repositories, external APIs, and execution agents.
          </p>
        </div>
        <span className="font-mono text-mono-xs px-gutter-md py-gutter-xs rounded bg-warning-container text-on-warning-container border border-warning/30">
          MVP Preview Connectors
        </span>
      </div>

      {error && (
        <div className="px-gutter-lg py-gutter-sm rounded bg-error-container border border-error/40 text-on-error-container text-body-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-gutter-lg">
        {integrations.map((item) => {
          const meta = PROVIDER_META[item.provider] || {
            title: item.provider,
            icon: 'extension',
            desc: 'Workspace connector configuration.',
            placeholder: 'Account or endpoint label',
          };
          return (
            <section
              key={item.provider}
              className="bg-panel border border-border-subtle rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-border-subtle">
                <div className="flex items-center gap-gutter-md">
                  <div className="w-10 h-10 rounded-lg bg-surface-input border border-border-strong flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px] text-cyan-accent">{meta.icon}</span>
                  </div>
                  <div>
                    <h2 className="font-headline text-headline-md text-text-primary">{meta.title}</h2>
                    <p className="text-body-sm text-text-secondary">{meta.desc}</p>
                  </div>
                </div>
                <span
                  className={`font-mono text-mono-xs px-gutter-md py-gutter-xs rounded border ${
                    item.connected
                      ? 'bg-success-container text-on-success-container border-success/30'
                      : 'bg-neutral-container text-on-neutral-container border-border-subtle'
                  }`}
                >
                  {item.connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-gutter-md">
                <label className="flex-1 min-w-[240px] flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-muted">Account / Target Label</span>
                  <input
                    type="text"
                    value={labels[item.provider] || ''}
                    onChange={(e) => setLabels({ ...labels, [item.provider]: e.target.value })}
                    placeholder={meta.placeholder}
                    className="px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm focus:border-chronos-orange focus:outline-none"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => toggleIntegration(item)}
                  className={`px-gutter-lg py-gutter-xs rounded font-label text-label-sm cursor-pointer transition-colors ${
                    item.connected
                      ? 'bg-error-container text-on-error-container border border-error/30 hover:bg-error/20'
                      : 'bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary'
                  }`}
                >
                  {item.connected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </AccountLayout>
  );
}
