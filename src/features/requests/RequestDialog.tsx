import { useState } from 'react';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { Textarea } from '../../components/Textarea';
import { LIMITS } from '../../domain/validation/result';
import { es } from '../../i18n/es';

interface RequestDialogProps {
  petName: string;
  ownerName: string;
  onConfirm: (message: string) => void;
  onCancel: () => void;
}

/** Confirmation of «Quiero adoptar» with an optional message (RF-014, RNF-016). */
export function RequestDialog({ petName, ownerName, onConfirm, onCancel }: RequestDialogProps) {
  const [message, setMessage] = useState('');
  const tooLong = message.trim().length > LIMITS.message;

  return (
    <Dialog title={es.adopt.dialogTitle(petName)} closeLabel={es.adopt.close} onClose={onCancel}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!tooLong) onConfirm(message);
        }}
      >
        <p>{es.adopt.dialogBody(ownerName)}</p>
        <Textarea
          label={es.adopt.messageLabel}
          hint={es.adopt.messageHint(LIMITS.message)}
          error={tooLong ? es.adopt.messageTooLong(LIMITS.message) : undefined}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {es.adopt.cancel}
          </Button>
          <Button type="submit" disabled={tooLong}>
            {es.adopt.confirm}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
