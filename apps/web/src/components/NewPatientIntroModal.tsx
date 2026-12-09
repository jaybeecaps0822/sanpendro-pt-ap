import { useEffect } from 'react';
import { Icon } from './Icons';

type Props = {
  open: boolean;
  onClose: () => void;
  onStart: () => void;
};

export function NewPatientIntroModal({ open, onClose, onStart }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-apex-navy/65 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-patient-intro-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-[1.75rem] bg-white p-6 text-apex-navy shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-apex-wash text-apex-navy">
            <Icon name="clipboardPlus" size={20} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-apex-navy"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <h2
          id="new-patient-intro-title"
          className="mt-4 font-display text-2xl font-bold text-apex-navy"
        >
          New Patient Record
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Create a standardized physical therapy examination and documentation record.
        </p>

        <p className="mt-5 text-xs leading-5 text-slate-600">
          Complete the patient examination and documentation using the available assessment sections.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onStart}
            className="apex-btn-primary px-5 py-2.5 text-xs"
          >
            Start Documentation
            <Icon name="arrow" size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
