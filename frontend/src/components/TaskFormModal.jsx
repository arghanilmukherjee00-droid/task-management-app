import { useEffect, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'

export function TaskFormModal({ isOpen, task, onClose, onSubmit, submitting }) {
  const isEditing = Boolean(task)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isCompleted, setIsCompleted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setTitle(task?.title || '')
      setDescription(task?.description || '')
      setIsCompleted(Boolean(task?.is_completed))
      setError('')
    }
  }, [isOpen, task])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, submitting, onClose])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!title.trim()) {
      setError('Task title is required.')
      return
    }
    if (!description.trim()) {
      setError('Task description is required.')
      return
    }

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        is_completed: isCompleted,
      })
    } catch (err) {
      setError(err.message || 'Could not save task.')
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose()
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 id="task-modal-title">{isEditing ? 'Edit Task' : 'Create New Task'}</h2>
            <p>
              {isEditing
                ? `Updating Task #${task.id}`
                : 'Add a title, description, and initial status.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="alert alert-error">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <label className="field">
              <span className="field-label">Title</span>
              <input
                type="text"
                className="input"
                placeholder="e.g., Prepare sprint review deck"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />
            </label>

            <label className="field">
              <span className="field-label">Description</span>
              <textarea
                className="textarea"
                placeholder="Write details, milestones, or notes for this task..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </label>

            <label className="checkbox-card">
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={(e) => setIsCompleted(e.target.checked)}
              />
              <div className="checkbox-card-text">
                <span className="checkbox-card-title">Mark as completed</span>
                <span className="checkbox-card-sub">
                  {isCompleted
                    ? 'This task will appear under Completed.'
                    : 'Leave unchecked to keep this task Pending.'}
                </span>
              </div>
            </label>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner sm" />
                  {isEditing ? 'Saving...' : 'Creating...'}
                </>
              ) : isEditing ? (
                'Save Changes'
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
