import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Eye,
  Hash,
  LayoutGrid,
  List,
  ListTodo,
  LogOut,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sun,
  Trash2,
} from 'lucide-react'
import { ApiError, tasksApi } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { ConfirmDeleteModal } from './ConfirmDeleteModal.jsx'
import { ProfileModal } from './ProfileModal.jsx'
import { TaskDetailModal } from './TaskDetailModal.jsx'
import { TaskFormModal } from './TaskFormModal.jsx'

function getInitials(name, username) {
  const source = (name || username || '?').trim()
  const parts = source.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function Dashboard({ theme, onToggleTheme, onToast }) {
  const { user, logout } = useAuth()

  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // 'all' | 'pending' | 'completed'
  const [sortBy, setSortBy] = useState('newest') // 'newest' | 'oldest' | 'title'
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'list'

  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [detailState, setDetailState] = useState({ taskId: null, initialTask: null })
  const [lookupId, setLookupId] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [busyTaskId, setBusyTaskId] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)

  const handleUnauthorized = useCallback(
    (err) => {
      if (err instanceof ApiError && err.status === 401) {
        onToast({
          type: 'error',
          title: 'Session expired',
          message: 'Please sign in again to continue.',
        })
        logout()
        return true
      }
      return false
    },
    [logout, onToast],
  )

  const fetchTasks = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      setLoadError('')
      try {
        const data = await tasksApi.list()
        setTasks(Array.isArray(data) ? data : [])
      } catch (err) {
        if (!handleUnauthorized(err)) {
          setLoadError(err.message || 'Failed to load tasks.')
        }
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [handleUnauthorized],
  )

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.is_completed).length
    const pending = total - completed
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100)
    return { total, completed, pending, rate }
  }, [tasks])

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = tasks.filter((task) => {
      if (filter === 'completed' && !task.is_completed) return false
      if (filter === 'pending' && task.is_completed) return false
      if (!query) return true
      return (
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        String(task.id).includes(query)
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') return a.id - b.id
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      return b.id - a.id
    })
  }, [tasks, search, filter, sortBy])

  const openCreateModal = () => {
    setEditingTask(null)
    setFormOpen(true)
  }

  const openEditModal = (task) => {
    setEditingTask(task)
    setFormOpen(true)
  }

  const handleSaveTask = async (payload) => {
    setSubmitting(true)
    try {
      if (editingTask) {
        const updated = await tasksApi.update(editingTask.id, payload)
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
        onToast({
          type: 'success',
          title: 'Task updated',
          message: `“${updated.title}” has been saved.`,
        })
      } else {
        const created = await tasksApi.create(payload)
        setTasks((prev) => [created, ...prev])
        onToast({
          type: 'success',
          title: 'Task created',
          message: `“${created.title}” added to your list.`,
        })
      }
      setFormOpen(false)
      setEditingTask(null)
    } catch (err) {
      if (handleUnauthorized(err)) return
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleComplete = async (task) => {
    setBusyTaskId(task.id)
    try {
      const updated = await tasksApi.update(task.id, {
        title: task.title,
        description: task.description,
        is_completed: !task.is_completed,
      })
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      onToast({
        type: 'success',
        title: updated.is_completed ? 'Marked completed' : 'Moved to pending',
        message: `“${updated.title}” updated.`,
      })
      return updated
    } catch (err) {
      if (!handleUnauthorized(err)) {
        onToast({
          type: 'error',
          title: 'Update failed',
          message: err.message || 'Could not update task status.',
        })
      }
      return null
    } finally {
      setBusyTaskId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await tasksApi.remove(deleteTarget.id)
      setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id))
      onToast({
        type: 'success',
        title: 'Task deleted',
        message: `“${deleteTarget.title}” was removed.`,
      })
      setDeleteTarget(null)
    } catch (err) {
      if (!handleUnauthorized(err)) {
        onToast({
          type: 'error',
          title: 'Delete failed',
          message: err.message || 'Could not delete task.',
        })
      }
    } finally {
      setDeleting(false)
    }
  }

  const handleLookupById = (e) => {
    e.preventDefault()
    const parsed = Number.parseInt(lookupId.trim(), 10)
    if (!Number.isInteger(parsed) || parsed <= 0) {
      onToast({
        type: 'info',
        title: 'Enter a valid Task ID',
        message: 'Provide a positive integer to fetch from /tasks/one_task/{id}.',
      })
      return
    }
    const existing = tasks.find((t) => t.id === parsed) || null
    setDetailState({ taskId: parsed, initialTask: existing })
    setLookupId('')
  }

  const handleLogout = () => {
    setProfileOpen(false)
    logout()
    onToast({
      type: 'info',
      title: 'Signed out',
      message: 'Your local session token has been cleared.',
    })
  }

  const firstName = (user?.name || user?.username || 'there').split(/\s+/)[0]

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            <span className="brand-logo">
              <CheckSquare size={19} strokeWidth={2.5} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em' }}>
                DevSync Tasks
              </div>
              <div className="brand-subtitle">Task Management Workspace</div>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="icon-btn bordered"
              onClick={() => fetchTasks({ silent: true })}
              disabled={refreshing || loading}
              aria-label="Refresh tasks"
              title="Refresh tasks"
            >
              <RefreshCw size={16} className={refreshing ? 'spin-anim' : ''} style={refreshing ? { animation: 'spin 0.8s linear infinite' } : undefined} />
            </button>

            <button
              type="button"
              className="icon-btn bordered"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="profile-chip"
              onClick={() => setProfileOpen(true)}
              title="View profile"
            >
              <span className="avatar">{getInitials(user?.name, user?.username)}</span>
              <span className="profile-chip-name">{user?.name || user?.username}</span>
            </button>

            <button
              type="button"
              className="icon-btn bordered"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <section className="page-header">
          <div>
            <h1>Good to see you, {firstName}</h1>
            <p>
              {stats.total === 0
                ? 'Create your first task to get started.'
                : `${stats.pending} pending · ${stats.completed} completed across ${stats.total} total tasks.`}
            </p>
          </div>

          <div className="header-actions">
            <form onSubmit={handleLookupById} style={{ display: 'flex', gap: 6 }}>
              <div className="input-wrap" style={{ width: 132 }}>
                <span className="input-icon">
                  <Hash size={14} />
                </span>
                <input
                  type="number"
                  min="1"
                  className="input with-icon"
                  style={{ paddingTop: 8, paddingBottom: 8, fontSize: 13 }}
                  placeholder="Find ID"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  aria-label="Find task by ID"
                />
              </div>
              <button type="submit" className="btn btn-secondary btn-sm" title="Fetch task by ID">
                Lookup
              </button>
            </form>

            <button type="button" className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={17} strokeWidth={2.5} />
              New Task
            </button>
          </div>
        </section>

        <section className="stats-grid" aria-label="Task summary">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Total Tasks</span>
              <span className="stat-icon primary">
                <ListTodo size={17} />
              </span>
            </div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-sub">Synced with your account</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Completed</span>
              <span className="stat-icon success">
                <CheckCircle2 size={17} />
              </span>
            </div>
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-sub">Finished and checked off</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Pending</span>
              <span className="stat-icon warning">
                <Clock size={17} />
              </span>
            </div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-sub">Still in progress</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Completion Rate</span>
              <span className="stat-icon primary" style={{ fontSize: 11, fontWeight: 800 }}>
                %
              </span>
            </div>
            <div className="stat-value">{stats.rate}%</div>
            <div className="progress-track" aria-label={`Completion progress ${stats.rate}%`}>
              <div className="progress-fill" style={{ width: `${stats.rate}%` }} />
            </div>
          </div>
        </section>

        <section className="toolbar" aria-label="Task filters and controls">
          <div className="toolbar-left">
            <div className="search-box">
              <span className="input-icon">
                <Search size={15} />
              </span>
              <input
                type="text"
                className="input with-icon"
                style={{ paddingTop: 8, paddingBottom: 8, fontSize: 13.5 }}
                placeholder="Search title, description, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter by status">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All <span className="count-pill">{stats.total}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'pending'}
                className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending <span className="count-pill">{stats.pending}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'completed'}
                className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
                onClick={() => setFilter('completed')}
              >
                Completed <span className="count-pill">{stats.completed}</span>
              </button>
            </div>
          </div>

          <div className="toolbar-right">
            <select
              className="select compact"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort tasks"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title A–Z</option>
            </select>

            <div className="view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                title="Grid view"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
                title="List view"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </section>

        {loadError && (
          <div className="alert alert-error" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{loadError}</span>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fetchTasks()}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="task-grid" aria-label="Loading tasks">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <ListTodo size={26} />
            </div>
            <h3>
              {tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
            </h3>
            <p>
              {tasks.length === 0
                ? 'Start organizing your day by adding your first task. Everything saves directly to your FastAPI database.'
                : 'Try clearing your search term or switching the status filter tab.'}
            </p>
            {tasks.length === 0 ? (
              <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                <Plus size={17} />
                Create your first task
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('')
                  setFilter('all')
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <section className="task-grid" aria-label="Tasks">
            {visibleTasks.map((task) => {
              const isBusy = busyTaskId === task.id
              return (
                <article
                  key={task.id}
                  className={`task-card ${task.is_completed ? 'completed' : 'pending'}`}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="task-card-header">
                      <div className="task-title-group">
                        <button
                          type="button"
                          className={`complete-toggle ${task.is_completed ? 'checked' : ''}`}
                          disabled={isBusy}
                          onClick={() => handleToggleComplete(task)}
                          aria-label={task.is_completed ? 'Mark as pending' : 'Mark as completed'}
                          title={task.is_completed ? 'Mark as pending' : 'Mark as completed'}
                        >
                          <Check size={13} strokeWidth={3} />
                        </button>
                        <h3
                          className={`task-title ${task.is_completed ? 'done' : ''}`}
                          onClick={() => setDetailState({ taskId: task.id, initialTask: task })}
                        >
                          {task.title}
                        </h3>
                      </div>
                      <span className="task-id-badge">#{task.id}</span>
                    </div>

                    <p className="task-desc">{task.description}</p>
                  </div>

                  <div className="task-card-footer">
                    <span className={`status-badge ${task.is_completed ? 'completed' : 'pending'}`}>
                      {task.is_completed ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                      {task.is_completed ? 'Completed' : 'Pending'}
                    </span>

                    <div className="task-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setDetailState({ taskId: task.id, initialTask: task })}
                        aria-label="View task details"
                        title="View details"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openEditModal(task)}
                        aria-label="Edit task"
                        title="Edit task"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => setDeleteTarget(task)}
                        aria-label="Delete task"
                        title="Delete task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>
        ) : (
          <section className="task-list" aria-label="Tasks">
            {visibleTasks.map((task) => {
              const isBusy = busyTaskId === task.id
              return (
                <article
                  key={task.id}
                  className={`task-row ${task.is_completed ? 'completed' : 'pending'}`}
                >
                  <div className="task-row-main">
                    <button
                      type="button"
                      className={`complete-toggle ${task.is_completed ? 'checked' : ''}`}
                      disabled={isBusy}
                      onClick={() => handleToggleComplete(task)}
                      aria-label={task.is_completed ? 'Mark as pending' : 'Mark as completed'}
                      title={task.is_completed ? 'Mark as pending' : 'Mark as completed'}
                    >
                      <Check size={13} strokeWidth={3} />
                    </button>

                    <div className="task-row-text">
                      <h3
                        className={`task-title ${task.is_completed ? 'done' : ''}`}
                        onClick={() => setDetailState({ taskId: task.id, initialTask: task })}
                      >
                        {task.title}
                      </h3>
                      <p className="task-row-desc">{task.description}</p>
                    </div>
                  </div>

                  <div className="task-row-meta">
                    <span className="task-id-badge">#{task.id}</span>
                    <span className={`status-badge ${task.is_completed ? 'completed' : 'pending'}`}>
                      {task.is_completed ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                      {task.is_completed ? 'Completed' : 'Pending'}
                    </span>

                    <div className="task-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setDetailState({ taskId: task.id, initialTask: task })}
                        aria-label="View task details"
                        title="View details"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openEditModal(task)}
                        aria-label="Edit task"
                        title="Edit task"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => setDeleteTarget(task)}
                        aria-label="Delete task"
                        title="Delete task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </main>

      <TaskFormModal
        isOpen={formOpen}
        task={editingTask}
        onClose={() => {
          setFormOpen(false)
          setEditingTask(null)
        }}
        onSubmit={handleSaveTask}
        submitting={submitting}
      />

      <TaskDetailModal
        taskId={detailState.taskId}
        initialTask={detailState.initialTask}
        onClose={() => setDetailState({ taskId: null, initialTask: null })}
        onEdit={openEditModal}
        onDelete={setDeleteTarget}
        onToggleComplete={handleToggleComplete}
        busyTaskId={busyTaskId}
      />

      <ConfirmDeleteModal
        task={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />

      <ProfileModal
        isOpen={profileOpen}
        user={user}
        taskCount={stats.total}
        onClose={() => setProfileOpen(false)}
        onLogout={handleLogout}
      />
    </div>
  )
}
