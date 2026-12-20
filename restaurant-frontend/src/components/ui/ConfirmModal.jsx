import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'

export default function ConfirmModal({ open, title, text, confirmLabel = 'Confirm', loading = false, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="leading-relaxed">{text}</p>
      <div className="flex flex-wrap gap-3">
        <Button loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Back
        </Button>
      </div>
    </Modal>
  )
}