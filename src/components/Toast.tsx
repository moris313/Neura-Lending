import React from 'react';
import { CheckCircle, XCircle, Info, Loader2, X, ExternalLink } from 'lucide-react';
import { useStore } from '../store/useStore';
import { NEURA_TESTNET } from '../config/contract';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useStore();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="toast-enter glass-card rounded-xl p-4 min-w-[320px] max-w-[400px] flex items-start gap-3"
        >
          {/* Icon */}
          <div className="flex-shrink-0">
            {toast.type === 'success' && <CheckCircle className="w-6 h-6 text-emerald-400" />}
            {toast.type === 'error' && <XCircle className="w-6 h-6 text-red-400" />}
            {toast.type === 'info' && <Info className="w-6 h-6 text-blue-400" />}
            {toast.type === 'loading' && <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-white">{toast.title}</h4>
            <p className="text-sm text-gray-400 mt-0.5">{toast.message}</p>
            {toast.txHash && (
              <a
                href={`${NEURA_TESTNET.blockExplorerUrls[0]}/tx/${toast.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-purple-400 hover:text-purple-300 mt-2"
              >
                View Transaction
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Close Button */}
          <button
            onClick={() => removeToast(toast.id)}
            className="flex-shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      ))}
    </div>
  );
};
