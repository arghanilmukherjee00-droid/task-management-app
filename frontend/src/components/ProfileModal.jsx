import { useEffect } from 'react'
import { LogOut, X } from 'lucide-react'

function getInitials(name, username) {
  const source = (name || username || '?').trim()
  const parts = source.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function ProfileModal({ isOpen, user, taskCount, onClose, onLogout }) {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen || !user) return null

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal sm">
        <div className="modal-header">
          <div>
            <h2 id="profile-modal-title">Account Profile</h2>
            <p>Verified via GET /users/is_auth</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="profile-hero">
            <div className="avatar lg">{getInitials(user.name, user.username)}</div>
            <div>
              <h3>{user.name}</h3>
              <span>@{user.username}</span>
            </div>
          </div>

          <div className="meta-grid">
            <div className="meta-item">
              <div className="meta-label">Email</div>
              <div className="meta-value">{user.email}</div>
            </div>
            <div className="meta-item">
              <div className="meta-label">Mobile</div>
              <div className="meta-value">{user.mobile}</div>
            </div>
            <div className="meta-item">
              <div className="meta-label">User ID</div>
              <div className="meta-value">#{user.id}</div>
            </div>
            <div className="meta-item">
              <div className="meta-label">Total Tasks</div>
              <div className="meta-value">{taskCount}</div>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button type="button" className="btn btn-danger-soft btn-sm" onClick={onLogout}>
            <LogOut size={15} />
            Sign Out
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
