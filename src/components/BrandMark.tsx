import { PawPrint } from 'lucide-react';
import { es } from '../i18n/es';

interface BrandMarkProps {
  /** `inverse` is lime on plum; `main` is plum on chalk (04 §2). */
  tone?: 'main' | 'inverse';
}

export function BrandMark({ tone = 'main' }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-display text-xl font-extrabold ${
        tone === 'inverse' ? 'text-lime' : 'text-plum'
      }`}
    >
      <PawPrint aria-hidden size={24} />
      {es.app.brand}
    </span>
  );
}
