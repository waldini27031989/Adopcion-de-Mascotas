import { IconButton } from './IconButton';
import { es } from '../i18n/es';

interface PetActionsProps {
  petName: string;
  liked?: boolean;
  /** When missing the heart is shown but disabled: favorites arrive in IMP-17. */
  onLike?: () => void;
}

/**
 * Actions that sit over a pet card (04 §10.2). One implementation for every view (RNF-024);
 * for now only the «Me gusta» button exists. «Pasar» and «Quiero adoptar» join in IMP-18 and IMP-14.
 */
export function PetActions({ petName, liked = false, onLike }: PetActionsProps) {
  return (
    <IconButton
      variant="like"
      label={liked ? es.ui.unlike : es.ui.likeName(petName)}
      pressed={liked}
      disabled={!onLike}
      onClick={onLike}
      className="size-11 bg-white/90"
    />
  );
}
