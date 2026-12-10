import { RotateCcw } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { Field } from '../../components/Field';
import { es } from '../../i18n/es';
import { demoService, type DemoService } from '../../services';

interface RestoreDemoDialogProps {
  onClose: () => void;
  /** Called after a successful restore. */
  onRestored?: () => void;
  /** Replaceable in tests. */
  service?: DemoService;
}

/**
 * Confirmation before restoring the demo data (RN-019): warns about the loss and the effect on
 * every tab, and needs the keyword typed so the button cannot be hit by accident (VD-10).
 */
export function RestoreDemoDialog({ onClose, onRestored, service = demoService }: RestoreDemoDialogProps) {
  const [typed, setTyped] = useState('');
  const [failed, setFailed] = useState(false);
  const ready = typed.trim().toUpperCase() === es.restore.keyword;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    try {
      service.reset();
    } catch (error) {
      console.error('Restoring the demo data failed', error);
      setFailed(true);
      return;
    }
    onClose();
    onRestored?.();
  }

  return (
    <Dialog title={es.restore.title} closeLabel={es.restore.close} onClose={onClose} icon={RotateCcw} tone="danger">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p>{es.restore.body}</p>
        <Field
          label={es.restore.typeLabel(es.restore.keyword)}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoComplete="off"
        />
        {failed && <Banner tone="error">{es.restore.failed}</Banner>}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            {es.restore.cancel}
          </Button>
          <Button type="submit" variant="danger" disabled={!ready}>
            {es.restore.confirm}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Secondary link-style button that opens the restore dialog; used on access, the top bar and the damaged-data screen. */
export function RestoreDemoButton({ onRestored, className = '' }: { onRestored?: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-medium text-ink-soft transition-colors duration-(--duration-fast) hover:bg-no-bg hover:text-no-fg ${className}`}
      >
        <RotateCcw aria-hidden size={16} />
        {es.restore.open}
      </button>
      <AnimatePresence>{open && <RestoreDemoDialog onClose={() => setOpen(false)} onRestored={onRestored} />}</AnimatePresence>
    </>
  );
}
