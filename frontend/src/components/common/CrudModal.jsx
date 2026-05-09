import React from 'react';

/**
 * Reusable Bootstrap 5 modal controlled entirely by React state.
 * No Bootstrap JS API is used so this works cleanly in tests.
 *
 * Props:
 *  show       – boolean: whether the modal is visible
 *  title      – string: modal header title
 *  onClose    – () => void: called when Cancel or backdrop is clicked
 *  onSubmit   – () => void: called when Save button is clicked
 *  submitting – boolean: disables Save and shows loading label
 *  size       – 'sm' | 'lg' | 'xl' | '' (default medium)
 *  children   – modal body content
 */
const CrudModal = ({ show, title, onClose, onSubmit, submitting = false, size = '', children }) => {
  if (!show) return null;

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="crud-modal-title"
      >
        <div className={`modal-dialog modal-dialog-centered${size ? ` modal-${size}` : ''}`}>
          <div className="modal-content shadow">
            <div className="modal-header">
              <h5 className="modal-title" id="crud-modal-title">{title}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>

            <div className="modal-body">{children}</div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                    Saving...
                  </>
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Backdrop */}
      <div className="modal-backdrop fade show" onClick={onClose} />
    </>
  );
};

export default CrudModal;
