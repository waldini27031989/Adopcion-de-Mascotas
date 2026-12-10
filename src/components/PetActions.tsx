import { IconButton } from './IconButton';
import { Button } from './Button';
import { es } from '../i18n/es';

interface PetActionsProps {
  petName: string;
  liked?: boolean;
  /** When missing the heart is shown but disabled. */
  onLike?: () => void;
  /** With `onPass` or `onAdopt` the full set of exploration actions is shown (04 §10.2). */
  onPass?: () => void;
  onAdopt?: () => void;
  /** Turns «Quiero adoptar» off, e.g. when a request already exists (RN-007). */
  adoptDisabled?: boolean;
}

/**
 * Actions of a pet (04 §10.2). One implementation for every view (RNF-024): over a card it is only the
 * «Me gusta» heart; in the exploration it is «Pasar», «Me gusta» and «Quiero adoptar», always visible
 * and 56 px tall (RNF-019).
 */
export function PetActions({ petName, liked = false, onLike, onPass, onAdopt, adoptDisabled = false }: PetActionsProps) {
  const full = onPass !== undefined || onAdopt !== undefined;
  const heart = (
    <IconButton
      variant="like"
      label={liked ? es.ui.unlikeName(petName) : es.ui.likeName(petName)}
      pressed={liked}
      disabled={!onLike}
      onClick={onLike}
      className={full ? '' : 'size-11 bg-surface/90 backdrop-blur-sm'}
    />
  );
  if (!full) return heart;
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <div className="flex items-center gap-6">
        <IconButton variant="pass" label={es.ui.passName(petName)} disabled={!onPass} onClick={onPass} />
        {heart}
      </div>
      <Button className="min-h-14 w-full" disabled={!onAdopt || adoptDisabled} onClick={onAdopt}>
        {es.adopt.action}
      </Button>
    </div>
  );
}
