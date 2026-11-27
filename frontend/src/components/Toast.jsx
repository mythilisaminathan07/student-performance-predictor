import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  if (!message) return null;

  return (
    <div className="toast-notification">
      {type === 'success' ? (
        <CheckCircle2 size={18} style={{ color: '#22c55e' }} />
      ) : (
        <AlertCircle size={18} style={{ color: '#ef4444' }} />
      )}
      <span>{message}</span>
    </div>
  );
}
