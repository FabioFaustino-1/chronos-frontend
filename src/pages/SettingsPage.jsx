import { useState } from 'react';
import AccountLayout from '../components/AccountLayout';
import { useAuth } from '../context/AuthContext';
import apiClient, { getApiErrorMessage } from '../api/client';

export default function SettingsPage() {
  const { user, workspace, token, persistSession } = useAuth();
  const [workspaceName, setWorkspaceName] = useState(workspace?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSaveWorkspace = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const { data } = await apiClient.put('/users/me', {
        fullName: user.fullName,
        workspaceName,
      });
      persistSession(token, data.user, data.workspace);
      setMessage('Workspace settings saved.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save workspace settings'));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await apiClient.put('/users/me/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Password updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to change password'));
    }
  };

  const plan = workspace?.plan;

  return (
    <AccountLayout pageTitle="General Settings">
      <div>
        <h1 className="font-headline text-headline-lg text-text-primary">Platform Settings</h1>
        <p className="text-body-md text-text-secondary mt-gutter-xs">
          Manage workspace defaults, password security, and Free Plan limits.
        </p>
      </div>

      {message && (
        <div className="px-gutter-lg py-gutter-sm rounded bg-success-container border border-success/30 text-on-success-container text-body-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="px-gutter-lg py-gutter-sm rounded bg-error-container border border-error/40 text-on-error-container text-body-sm">
          {error}
        </div>
      )}

      <section className="bg-panel border border-border-subtle rounded-lg p-gutter-xl">
        <h2 className="text-title-sm text-text-primary pb-gutter-md border-b border-border-subtle mb-gutter-lg">
          Workspace & Plan Quota
        </h2>
        <form onSubmit={handleSaveWorkspace} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-end">
          <label className="md:col-span-6 flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary">Workspace Name</span>
            <input
              type="text"
              required
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary focus:border-chronos-orange focus:outline-none"
            />
          </label>
          <div className="md:col-span-4">
            <div className="text-label-sm text-text-muted">Active Plan</div>
            <div className="font-mono text-mono-sm text-chronos-orange mt-1">
              {plan?.name || 'Free Plan'} ({workspace?.projectsCount || 0}/{plan?.maxProjects || 10} projects ·{' '}
              {workspace?.foldersCount || 0}/{plan?.maxFolders || 10} folders)
            </div>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-sm cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </section>

      <section className="bg-panel border border-border-subtle rounded-lg p-gutter-xl">
        <h2 className="text-title-sm text-text-primary pb-gutter-md border-b border-border-subtle mb-gutter-lg">
          Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-end">
          <label className="md:col-span-5 flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary">Current Password</span>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary focus:border-chronos-orange focus:outline-none"
            />
          </label>
          <label className="md:col-span-5 flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary">New Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary focus:border-chronos-orange focus:outline-none"
            />
          </label>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-panel-elevated hover:bg-neutral-container border border-border-strong text-text-primary font-label text-label-sm cursor-pointer"
            >
              Update
            </button>
          </div>
        </form>
      </section>
    </AccountLayout>
  );
}
