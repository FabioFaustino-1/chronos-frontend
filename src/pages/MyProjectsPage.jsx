import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChronosLogo from '../components/ChronosLogo';
import { useAuth } from '../context/AuthContext';
import apiClient, { getApiErrorMessage } from '../api/client';

export default function MyProjectsPage() {
  const { user, workspace, refreshMe, logout } = useAuth();
  const navigate = useNavigate();

  const [folders, setFolders] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Folder Modal State
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState(null);
  const [folderForm, setFolderForm] = useState({ name: '', description: '', color: 'cyan' });

  // Project Modal State
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    version: 'v1.0.0',
    baseUrl: '',
    status: 'ACTIVE',
    environment: 'DEV',
    folderId: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [foldersRes, projectsRes] = await Promise.all([
        apiClient.get('/folders'),
        apiClient.get('/projects'),
      ]);
      setFolders(foldersRes.data);
      setProjects(projectsRes.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load workspace data'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateFolder = () => {
    setEditingFolder(null);
    setFolderForm({ name: '', description: '', color: 'cyan' });
    setFolderModalOpen(true);
  };

  const openEditFolder = (folder) => {
    setEditingFolder(folder);
    setFolderForm({ name: folder.name, description: folder.description || '', color: folder.color || 'cyan' });
    setFolderModalOpen(true);
  };

  const handleSaveFolder = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingFolder) {
        await apiClient.put(`/folders/${editingFolder.id}`, folderForm);
      } else {
        await apiClient.post('/folders', folderForm);
      }
      setFolderModalOpen(false);
      await Promise.all([loadData(), refreshMe()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save folder'));
    }
  };

  const handleDeleteFolder = async (folderId) => {
    if (!window.confirm('Delete this folder? Projects inside will remain ungrouped.')) return;
    try {
      await apiClient.delete(`/folders/${folderId}`);
      if (selectedFolderId === folderId) setSelectedFolderId('ALL');
      await Promise.all([loadData(), refreshMe()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete folder'));
    }
  };

  const openCreateProject = () => {
    setEditingProject(null);
    setProjectForm({
      name: '',
      description: '',
      version: 'v1.0.0',
      baseUrl: '',
      status: 'ACTIVE',
      environment: 'DEV',
      folderId: selectedFolderId !== 'ALL' && selectedFolderId !== 'UNGROUPED' ? String(selectedFolderId) : '',
    });
    setProjectModalOpen(true);
  };

  const openEditProject = (project) => {
    setEditingProject(project);
    setProjectForm({
      name: project.name,
      description: project.description || '',
      version: project.version || 'v1.0.0',
      baseUrl: project.baseUrl || '',
      status: project.status || 'ACTIVE',
      environment: project.environment || 'DEV',
      folderId: project.folderId ? String(project.folderId) : '',
    });
    setProjectModalOpen(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...projectForm,
      folderId: projectForm.folderId ? Number(projectForm.folderId) : null,
    };
    try {
      if (editingProject) {
        await apiClient.put(`/projects/${editingProject.id}`, payload);
      } else {
        await apiClient.post('/projects', payload);
      }
      setProjectModalOpen(false);
      await Promise.all([loadData(), refreshMe()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save project'));
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Delete this project and all its endpoints, components, and history?')) return;
    try {
      await apiClient.delete(`/projects/${projectId}`);
      await Promise.all([loadData(), refreshMe()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete project'));
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesFolder =
      selectedFolderId === 'ALL'
        ? true
        : selectedFolderId === 'UNGROUPED'
        ? !p.folderId
        : p.folderId === selectedFolderId;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.folderName || '').toLowerCase().includes(q);
    return matchesFolder && matchesQuery;
  });

  const plan = workspace?.plan;

  return (
    <div className="min-h-screen flex flex-col bg-deep-navy text-text-primary">
      {/* Top Application Bar */}
      <header className="sticky top-0 z-30 h-14 bg-panel border-b border-border-subtle px-gutter-xl flex items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-lg">
          <Link to="/projects" className="flex items-center">
            <ChronosLogo size={24} />
          </Link>
          <span className="h-4 w-px bg-border-strong" aria-hidden="true" />
          <div className="flex items-center gap-gutter-sm">
            <span className="text-label-lg text-text-primary">My Projects</span>
            <span className="hidden sm:inline-block font-mono text-mono-xs px-gutter-sm py-0.5 rounded bg-primary-container text-on-primary-container">
              {plan?.name || 'Free Plan'} · {projects.length}/{plan?.maxProjects || 10}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-md">
          <Link
            to="/integrations"
            className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-body-sm text-text-secondary hover:text-text-primary"
          >
            <span className="material-symbols-outlined text-[16px]">extension</span>
            <span>Integrations</span>
          </Link>
          <Link
            to="/settings"
            className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-surface-input border border-border-subtle text-body-sm text-text-secondary hover:text-text-primary"
          >
            <span className="material-symbols-outlined text-[16px]">settings</span>
            <span>Settings</span>
          </Link>
          <Link
            to="/profile"
            className="inline-flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded hover:bg-panel-elevated transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-primary-container border border-chronos-orange/50 flex items-center justify-center">
              <span className="text-label-sm text-on-primary-container">{user?.avatarInitials || 'CH'}</span>
            </div>
            <span className="hidden md:inline text-body-sm text-text-primary">{user?.fullName}</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            title="Sign out"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-panel-elevated hover:bg-error-container border border-border-subtle text-text-secondary hover:text-on-error-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-gutter-xl max-w-[1440px] w-full mx-auto flex flex-col gap-section">
        {/* Workspace Header + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-lg text-text-primary">
              {workspace?.name || 'Personal Workspace'}
            </h1>
            <p className="text-body-md text-text-secondary mt-gutter-xs">
              Organize software projects in folders and launch API testing, architecture modeling, or simulations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={openCreateFolder}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-panel-elevated hover:bg-neutral-container border border-border-strong text-text-primary font-label text-label-lg transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-cyan-accent">create_new_folder</span>
              <span>New Folder</span>
            </button>
            <button
              type="button"
              onClick={openCreateProject}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>New Project</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="px-gutter-lg py-gutter-md rounded bg-error-container border border-error/40 text-on-error-container text-body-md flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} className="text-label-sm underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Folders Strip */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="text-title-sm text-text-primary">
              Folders ({folders.length}/{plan?.maxFolders || 10})
            </h2>
            <div className="relative w-64">
              <span className="material-symbols-outlined text-[16px] text-text-muted absolute left-3 top-1/2 -translate-y-1/2">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="w-full pl-9 pr-3 py-1.5 rounded bg-surface-input border border-border-subtle text-body-sm text-text-primary focus:border-chronos-orange focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-gutter-md">
            <button
              type="button"
              onClick={() => setSelectedFolderId('ALL')}
              className={`text-left p-gutter-md rounded-lg border transition-colors cursor-pointer ${
                selectedFolderId === 'ALL'
                  ? 'bg-panel-elevated border-chronos-orange'
                  : 'bg-panel border-border-subtle hover:border-border-strong'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="material-symbols-outlined text-[20px] text-chronos-orange">workspaces</span>
                <span className="font-mono text-mono-xs text-text-muted">{projects.length}</span>
              </div>
              <div className="text-title-sm text-text-primary mt-gutter-sm">All Projects</div>
              <div className="text-body-sm text-text-muted">Entire workspace</div>
            </button>

            {folders.map((folder) => (
              <div
                key={folder.id}
                onClick={() => setSelectedFolderId(folder.id)}
                className={`group p-gutter-md rounded-lg border transition-colors cursor-pointer ${
                  selectedFolderId === folder.id
                    ? 'bg-panel-elevated border-cyan-accent'
                    : 'bg-panel border-border-subtle hover:border-border-strong'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-[20px] text-cyan-accent">folder</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-mono-xs text-text-muted mr-1">{folder.projectCount}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditFolder(folder);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-text-muted hover:text-text-primary"
                      title="Edit folder"
                    >
                      <span className="material-symbols-outlined text-[15px]">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFolder(folder.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-text-muted hover:text-error"
                      title="Delete folder"
                    >
                      <span className="material-symbols-outlined text-[15px]">delete</span>
                    </button>
                  </div>
                </div>
                <div className="text-title-sm text-text-primary mt-gutter-sm truncate">{folder.name}</div>
                <div className="text-body-sm text-text-muted truncate">{folder.description || 'Project folder'}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Projects Grid */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="text-title-sm text-text-primary">
            Projects ({filteredProjects.length})
          </h2>

          {loading ? (
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-xl text-center text-text-secondary">
              Loading projects...
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="bg-panel border border-border-subtle rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-[36px] text-text-muted">deployed_code</span>
              <div>
                <div className="text-title-sm text-text-primary">No projects found</div>
                <p className="text-body-sm text-text-secondary mt-1">
                  Create your first project to start testing APIs and modeling architecture.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateProject}
                className="px-gutter-lg py-gutter-sm rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg cursor-pointer"
              >
                Create Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-panel border border-border-subtle hover:border-border-strong rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <Link
                        to={`/projects/${project.id}/overview`}
                        className="font-headline text-headline-md text-text-primary hover:text-chronos-orange transition-colors truncate"
                      >
                        {project.name}
                      </Link>
                      <span className="font-mono text-mono-xs px-gutter-sm py-0.5 rounded bg-secondary-container text-on-secondary-container shrink-0">
                        {project.version}
                      </span>
                    </div>

                    <p className="text-body-sm text-text-secondary mt-gutter-xs line-clamp-2 min-h-[34px]">
                      {project.description || 'No description provided.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-md">
                      <span className="font-mono text-mono-xs px-2 py-0.5 rounded bg-success-container text-on-success-container">
                        {project.status}
                      </span>
                      <span className="font-mono text-mono-xs px-2 py-0.5 rounded bg-surface-input border border-border-subtle text-text-secondary">
                        {project.environment}
                      </span>
                      {project.folderName && (
                        <span className="font-mono text-mono-xs px-2 py-0.5 rounded bg-surface-input border border-border-subtle text-cyan-accent">
                          {project.folderName}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-gutter-md border-t border-border-subtle flex items-center justify-between">
                    <div className="flex items-center gap-gutter-md font-mono text-mono-xs text-text-muted">
                      <span>{project.endpointsCount} APIs</span>
                      <span>{project.componentsCount} Nodes</span>
                    </div>
                    <div className="flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => openEditProject(project)}
                        className="p-1.5 rounded bg-surface-input hover:bg-panel-elevated border border-border-subtle text-text-secondary hover:text-text-primary cursor-pointer"
                        title="Edit project"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project.id)}
                        className="p-1.5 rounded bg-surface-input hover:bg-error-container border border-border-subtle text-text-secondary hover:text-on-error-container cursor-pointer"
                        title="Delete project"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                      <Link
                        to={`/projects/${project.id}/overview`}
                        className="inline-flex items-center gap-1 px-gutter-md py-1 rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-sm transition-colors"
                      >
                        <span>Open</span>
                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Folder Modal */}
      {folderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-gutter-lg">
          <div className="w-full max-w-md bg-panel border border-border-strong rounded-lg p-gutter-xl">
            <h2 className="font-headline text-headline-md text-text-primary">
              {editingFolder ? 'Edit Folder' : 'New Folder'}
            </h2>
            <form onSubmit={handleSaveFolder} className="mt-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Folder Name</span>
                <input
                  type="text"
                  required
                  value={folderForm.name}
                  onChange={(e) => setFolderForm({ ...folderForm, name: e.target.value })}
                  placeholder="e.g. Core Microservices"
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Description</span>
                <input
                  type="text"
                  value={folderForm.description}
                  onChange={(e) => setFolderForm({ ...folderForm, description: e.target.value })}
                  placeholder="Optional description"
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
                />
              </label>
              <div className="flex justify-end gap-gutter-sm mt-gutter-sm">
                <button
                  type="button"
                  onClick={() => setFolderModalOpen(false)}
                  className="px-gutter-lg py-gutter-xs rounded bg-panel-elevated border border-border-subtle text-label-lg text-text-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg cursor-pointer"
                >
                  Save Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Project Modal */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-gutter-lg">
          <div className="w-full max-w-lg bg-panel border border-border-strong rounded-lg p-gutter-xl">
            <h2 className="font-headline text-headline-md text-text-primary">
              {editingProject ? 'Edit Project' : 'New Project'}
            </h2>
            <form onSubmit={handleSaveProject} className="mt-gutter-lg flex flex-col gap-gutter-md">
              <div className="grid grid-cols-3 gap-gutter-md">
                <label className="col-span-2 flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Project Name</span>
                  <input
                    type="text"
                    required
                    value={projectForm.name}
                    onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                    placeholder="e.g. Payment Gateway"
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Version</span>
                  <input
                    type="text"
                    value={projectForm.version}
                    onChange={(e) => setProjectForm({ ...projectForm, version: e.target.value })}
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm focus:border-chronos-orange focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Description</span>
                <textarea
                  rows={2}
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  placeholder="Describe the service, API, or application..."
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-md focus:border-chronos-orange focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-text-secondary uppercase">Base URL (optional)</span>
                <input
                  type="text"
                  value={projectForm.baseUrl}
                  onChange={(e) => setProjectForm({ ...projectForm, baseUrl: e.target.value })}
                  placeholder="https://api.example.com"
                  className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary font-mono text-mono-sm focus:border-chronos-orange focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Folder</span>
                  <select
                    value={projectForm.folderId}
                    onChange={(e) => setProjectForm({ ...projectForm, folderId: e.target.value })}
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-sm focus:border-chronos-orange focus:outline-none"
                  >
                    <option value="">No Folder</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Environment</span>
                  <select
                    value={projectForm.environment}
                    onChange={(e) => setProjectForm({ ...projectForm, environment: e.target.value })}
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-sm focus:border-chronos-orange focus:outline-none"
                  >
                    <option value="DEV">DEV</option>
                    <option value="STAGING">STAGING</option>
                    <option value="PROD">PROD</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-sm text-text-secondary uppercase">Status</span>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                    className="px-gutter-md py-gutter-sm rounded bg-surface-input border border-border-subtle text-text-primary text-body-sm focus:border-chronos-orange focus:outline-none"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PAUSED">PAUSED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </label>
              </div>

              <div className="flex justify-end gap-gutter-sm mt-gutter-sm">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="px-gutter-lg py-gutter-xs rounded bg-panel-elevated border border-border-subtle text-label-lg text-text-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-chronos-orange hover:bg-chronos-orange-hover text-on-primary font-label text-label-lg cursor-pointer"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
