import { useEffect } from 'react';
import { Icon } from './Icons';

type Props = {
  open: boolean;
  onClose: () => void;
  onStart: () => void;
};

const WORKFLOW_TOP = ['Demographics', 'Subjective', 'Objective', 'Assessment', 'Plan'];
const WORKFLOW_BOTTOM = ['Review', 'Save / Submit'];

const REMINDERS = [
  {
    icon: 'task',
    title: 'Documentation',
    description:
      'Complete all mandatory fields and applicable examination sections based on your patient assessment.',
  },
  {
    icon: 'swap',
    title: 'Navigation',
    description: 'You may navigate between sections at any time.',
  },
  {
    icon: 'clock',
    title: 'Auto-save',
    description:
      'Your progress is automatically saved as a draft. You may resume documentation later.',
  },
  {
    icon: 'shieldCheck',
    title: 'Patient Confidentiality',
    description: 'Maintain the privacy and confidentiality of all patient information.',
  },
  {
    icon: 'user',
    title: 'Clinical Responsibility',
    description:
      'APEX assists in documentation. Clinical reasoning and decision-making remain the responsibility of the user.',
  },
  {
    icon: 'file',
    title: 'Review and Submission',
    description: 'Verify the accuracy and completeness of your documentation before submitting.',
  },
];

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

        <div className="my-5 border-t border-slate-100" />

        <div>
          <h3 className="text-xs font-bold text-apex-navy">Documentation Workflow</h3>
          <div className="mt-3 rounded-2xl border border-slate-100 bg-apex-wash/60 px-4 py-5 sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {WORKFLOW_TOP.map((step, i) => (
                <div key={step} className="flex items-center gap-2">
                  <span className="rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-[11px] font-semibold text-apex-navy shadow-sm">
                    {step}
                  </span>
                  {i < WORKFLOW_TOP.length - 1 && (
                    <span aria-hidden="true" className="text-xs font-bold text-slate-400">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="my-2.5 flex justify-center text-xs font-bold text-slate-400">
              ↓
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {WORKFLOW_BOTTOM.map((step, i) => (
                <div key={step} className="flex items-center gap-2">
                  <span className="rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-[11px] font-semibold text-apex-navy shadow-sm">
                    {step}
                  </span>
                  {i < WORKFLOW_BOTTOM.length - 1 && (
                    <span aria-hidden="true" className="text-xs font-bold text-slate-400">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-xs font-bold text-apex-navy">Instructions and Reminders</h3>
          <ul className="mt-3 space-y-3.5">
            {REMINDERS.map((item) => (
              <li key={item.title} className="flex items-start gap-3.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-apex-wash text-apex-blue">
                  <Icon name={item.icon} size={15} />
                </span>
                <div>
                  <div className="text-xs font-bold text-apex-navy">{item.title}</div>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-500">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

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
