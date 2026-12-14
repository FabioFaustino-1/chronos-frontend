import { useState } from 'react';
import AccountLayout from '../components/AccountLayout';
import { useAuth } from '../context/AuthContext';
import apiClient, { getApiErrorMessage } from '../api/client';

export default function UserProfilePage() {
  const { user, workspace, persistSession, token } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    role: user?.role || '',
    organization: user?.organization || '',
    timezone: user?.timezone || 'UTC',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await apiClient.put('/users/me', form);
      persistSession(token, data.user, data.workspace);
      setEditing(false);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update profile'));
    }
  };

  return (
    <AccountLayout pageTitle="User Profile">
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

      <section className="bg-panel border border-border-subtle rounded-lg p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-lg">
          <div className="w-16 h-16 rounded-full bg-primary-container border-2 border-chronos-orange flex items-center justify-center shrink-0">
            <span className="font-headline text-headline-lg text-on-primary-container">
              {user?.avatarInitials || 'CH'}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-gutter-md">
              <h1 className="font-headline text-headline-lg text-text-primary">{user?.fullName}</h1>
              <span className="font-mono text-mono-xs px-gutter-sm py-0.5 rounded bg-primary-container text-on-primary-container">
                {workspace?.plan?.name || 'Free Plan'}
              </span>
            </div>
            <div className="font-mono text-mono-sm text-text-secondary mt-gutter-xs">{user?.email}</div>
            <div className="text-body-sm text-text-muted mt-gutter-xs">
              Account created: {user?.createdAt?.slice(0, 10)}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm({
              fullName: user?.fullName || '',
              role: user?.role || '',
              organization: user?.organization || '',
              timezone: user?.timezone || 'UTC',
            });
            setEditing((v) => !v);
          }}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">edit</span>
          <span className="text-label-lg">{editing ? 'Cancel' : 'Edit Profile'}</span>
        </button>
      </section>

      <section className="bg-panel border border-border-subtle rounded-lg p-gutter-xl">
        <h2 className="text-title-sm text-text-primary pb-gutter-md border-b border-border-subtle mb-gutter-lg">
          Personal Information
        </h2>

        {editing ? (
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-text-muted">Full Name</span>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-text-muted">Role</span>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-text-muted">Organization</span>
              <input
                type="text"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-text-muted">Timezone</span>
              <input
                type="text"
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm"
              />
            </label>
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="px-gutter-xl py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <div>
              <div className="text-label-sm text-text-muted">Full Name</div>
              <div className="text-body-md text-text-primary mt-gutter-xs">{user?.fullName}</div>
            </div>
            <div>
              <div className="text-label-sm text-text-muted">Email Address</div>
              <div className="font-mono text-mono-sm text-text-primary mt-gutter-xs">{user?.email}</div>
            </div>
            <div>
              <div className="text-label-sm text-text-muted">Role</div>
              <div className="text-body-md text-text-primary mt-gutter-xs">{user?.role}</div>
            </div>
            <div>
              <div className="text-label-sm text-text-muted">Organization</div>
              <div className="text-body-md text-text-primary mt-gutter-xs">{user?.organization}</div>
            </div>
          </div>
        )}
      </section>
    </AccountLayout>
  );
}
