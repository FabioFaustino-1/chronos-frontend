import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChronosLogo from '../components/ChronosLogo';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/client';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Software Developer');
  const [organization, setOrganization] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ fullName, email, password, role, organization });
      navigate('/projects');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not create account'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-gutter-lg py-gutter-xl bg-deep-navy">
      <div className="w-full max-w-md bg-panel border border-border-subtle rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-center text-center gap-gutter-sm pb-gutter-md border-b border-border-subtle">
          <Link to="/" className="flex items-center">
            <ChronosLogo size={28} />
          </Link>
          <h1 className="font-headline text-headline-lg text-text-primary mt-gutter-xs">Create your account</h1>
          <p className="text-body-sm text-text-secondary">
            Includes a personal workspace on the Free Plan.
          </p>
        </div>

        {error && (
          <div className="px-gutter-md py-gutter-sm rounded bg-error-container border border-error/40 text-on-error-container text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary uppercase">Full Name</span>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Elena Rostova"
              className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary uppercase">Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena@company.com"
              className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm focus:border-chronos-orange focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-text-secondary uppercase">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-text-secondary uppercase">Role</span>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-sm focus:border-chronos-orange focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-text-secondary uppercase">Organization</span>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Optional"
                className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-sm focus:border-chronos-orange focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-gutter-sm w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover disabled:opacity-60 text-on-primary font-label text-label-lg transition-colors cursor-pointer"
          >
            <span>{submitting ? 'Creating Workspace...' : 'Create Account'}</span>
            <span className="material-symbols-outlined text-[18px]">person_add</span>
          </button>
        </form>

        <div className="pt-gutter-md border-t border-border-subtle text-center text-body-sm text-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="text-cyan-accent hover:underline font-bold">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
