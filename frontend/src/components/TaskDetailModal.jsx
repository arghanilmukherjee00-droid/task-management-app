import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Clock, Pencil, Trash2, X } from 'lucide-react'
import { tasksApi } from '../api.js'

export function TaskDetailModal({
  taskId,
  initialTask,
  onClose,
  onEdit,
  onDelete,
  onToggleComplete,
  busyTaskId,
}) {
  const [task, setTask] = useState(initialTask || null)
  const [loading, setLoading] = useState(Boolean(taskId))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!taskId) return
    let active = true
    setTask(initialTask || null)
    setError('')
    setLoading(true)

    tasksApi
      .getById(taskId)
      .then((fresh) => {
        if (active) setTask(fresh)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load task details.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [taskId, initialTask])

  useEffect(() => {
    if (!taskId) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [taskId, onClose])

  if (!taskId) return null

  const isBusy = task && busyTaskId === task.id

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h2 id="detail-modal-title" style={{ wordBreak: 'break-word' }}>
              {task ? task.title : `Task #${taskId}`}
            </h2>
            <p>Fetched live from GET /tasks/one_task/{taskId}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {loading && !task ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '28px 0', gap: 10 }}>
              <span className="spinner" />
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Loading task details...</span>
            </div>
          ) : error && !task ? (
            <div className="alert alert-error">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          ) : (
            task && (
              <>
                {error && (
                  <div className="alert alert-warning">
                    <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{error}</span>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span className={`status-badge ${task.is_completed ? 'completed' : 'pending'}`}>
                    {task.is_completed ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                    {task.is_completed ? 'Completed' : 'Pending'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={isBusy}
                    onClick={async () => {
                      const updated = await onToggleComplete(task)
                      if (updated) setTask(updated)
                    }}
                  >
                    {task.is_completed ? 'Mark as Pending' : 'Mark as Completed'}
                  </button>
                </div>

                <div>
                  <div className="field-label" style={{ marginBottom: 6 }}>
                    Description
                  </div>
                  <p className="detail-description">{task.description || 'No description provided.'}</p>
                </div>

                <div className="meta-grid">
                  <div className="meta-item">
                    <div className="meta-label">Task ID</div>
                    <div className="meta-value">#{task.id}</div>
                  </div>
                  <div className="meta-item">
                    <div className="meta-label">Owner User ID</div>
                    <div className="meta-value">{task.user_id ?? '—'}</div>
                  </div>
                </div>
              </>
            )
          )}
        </div>

        <div className="modal-footer" style={{ justifyContent: task ? 'space-between' : 'flex-end' }}>
          {task && (
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => {
                onClose()
                onDelete(task)
              }}
            >
              <Trash2 size={15} />
              Delete
            </button>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            {task && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose()
                  onEdit(task)
                }}
              >
                <Pencil size={15} />
                Edit Task
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
