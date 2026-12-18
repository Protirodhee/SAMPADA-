import React from 'react';
import { RotateCcw, AlertTriangle, X, Database, ShieldAlert } from 'lucide-react';

interface ResetDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: () => void;
}

export const ResetDemoModal: React.FC<ResetDemoModalProps> = ({
  isOpen,
  onClose,
  onConfirmReset,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="reset-demo-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        id="reset-demo-modal-container"
        className="relative w-full max-w-md rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-6 text-slate-100 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="btn-close-reset-modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon & Heading */}
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-wide">
              Reset Demo Data?
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Restore the initial SAMPADA prototype demonstration state
            </p>
          </div>
        </div>

        {/* Warning & Scope Description */}
        <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-600/30 text-xs text-amber-200/90 leading-relaxed space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Prototype Data Reset Notice</span>
          </div>
          <p>
            This will remove all prototype allocations, reallocations, activity history and restore the initial SAMPADA demo state.
          </p>
        </div>

        {/* Detailed Itemized Impact */}
        <div className="space-y-2 text-xs text-slate-300">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            What will be restored:
          </span>
          <ul className="space-y-1.5 text-[11px] text-slate-300">
            <li className="flex items-start gap-2">
              <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>Restores all 8 public asset nodes to initial baseline capacity & utilization</span>
            </li>
            <li className="flex items-start gap-2">
              <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>Resets active bookings to the default verified government allocation registry</span>
            </li>
            <li className="flex items-start gap-2">
              <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>Clears simulated priority reallocations and returns activity feed to baseline</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
              <span>Only clears SAMPADA prototype storage keys without affecting other browser data</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            id="btn-cancel-reset-demo"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            id="btn-confirm-reset-demo"
            onClick={() => {
              onConfirmReset();
              onClose();
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-red-600 hover:bg-red-500 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
