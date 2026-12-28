import { useEffect } from 'react'
import { Trash2, X } from 'lucide-react'

export function ConfirmDeleteModal({ task, onClose, onConfirm, deleting }) {
  useEffect(() => {
    if (!task) return
    const handleKey = (e) => {
      if (e.key === 'Escape' && !deleting) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [task, deleting, onClose])

  if (!task) return null

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose()
      }}
    >
      <div className="modal sm">
        <div className="modal-header">
          <div>
            <h2 id="delete-modal-title">Delete task?</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
            You are about to permanently delete{' '}
            <strong style={{ color: 'var(--text)' }}>“{task.title}”</strong> (Task #{task.id}).
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? (
              <>
                <span className="spinner sm" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={15} />
                Delete Task
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
