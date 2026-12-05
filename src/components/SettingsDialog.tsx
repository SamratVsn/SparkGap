import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { UserProfile } from '../types';
import { Modal } from './Modal';
import { ProfileForm } from './ProfileForm';

interface SettingsDialogProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
  onReset: () => void;
}

export function SettingsDialog({
  open,
  profile,
  onClose,
  onSave,
  onReset,
}: SettingsDialogProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!open) setConfirmingReset(false);
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} labelledBy="settings-title">
      <div className="flex items-start justify-between gap-6 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 id="settings-title" className="text-[15px] font-medium tracking-[-0.01em] text-ink">
            Profile and settings
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">Your context, kept on this device.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="-mr-1 rounded p-1 text-muted transition-colors hover:text-ink"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 py-6 sm:px-6">
        <ProfileForm
          key={open ? 'settings-open' : 'settings-closed'}
          initial={profile}
          submitLabel="Save profile"
          onSubmit={onSave}
          compact
        />

        <section className="mt-9 border-t border-line pt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-[13px] font-medium text-ink">Your data</h3>
              <p className="mt-1 max-w-[38ch] text-[11.5px] leading-5 text-muted">
                Clearing removes your profile, streak, and entire check history from
                this browser. It cannot be undone.
              </p>
            </div>
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="text-[12px] font-medium text-muted transition-colors hover:text-watch"
              >
                Clear all data
              </button>
            ) : null}
          </div>

          {confirmingReset ? (
            <div className="mt-4 border border-watch/25 bg-watch/[0.04] p-3.5">
              <p className="text-[12px] leading-5 text-ink/90">
                Are you sure you want to start over?
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onReset}
                  className="h-8 rounded-md border border-watch/35 bg-watch/10 px-3 text-[11.5px] font-medium text-watch transition-colors hover:bg-watch/15"
                >
                  Yes, clear everything
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="h-8 rounded-md border border-line px-3 text-[11.5px] text-muted transition-colors hover:text-ink"
                >
                  Keep my data
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </Modal>
  );
}
