import { PawPrint, Search } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { Button } from '../../components/Button';
import { useSession } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { assetUrl } from '../../lib/assetUrl';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { HeroSlideshow, type ShowcaseSlide } from './HeroSlideshow';

// Fixed curated set of demo pet photos from `public/seed/pets/` (VD-24).
const HOME_SLIDES: readonly ShowcaseSlide[] = [
  { id: 'luna', src: assetUrl('seed/pets/pet-luna-1.jpg'), alt: es.home.slideAlts.luna },
  { id: 'simba', src: assetUrl('seed/pets/pet-simba-1.jpg'), alt: es.home.slideAlts.simba },
  { id: 'max', src: assetUrl('seed/pets/pet-max-1.jpg'), alt: es.home.slideAlts.max },
  { id: 'michi', src: assetUrl('seed/pets/pet-michi-1.jpg'), alt: es.home.slideAlts.michi },
];

interface HomePageProps {
  /** Route to the simulated user picker / registration view (`/acceso`). */
  loginPath: string;
  /** Route to Explore when the tab already has an active session. */
  explorePath: string;
}

/**
 * Public landing page (`#/`, VD-24): rotating pet photo hero + primary CTA to access
 * (never lists users) and a closing Plum manifesto band with the affinity legend.
 */
export function HomePage({ loginPath, explorePath }: HomePageProps) {
  const { user } = useSession();
  const navigate = useAnimatedNavigate();
  const targetPath = user ? explorePath : loginPath;

  return (
    <main className="flex min-h-dvh flex-col bg-plum text-chalk">
      <HeroSlideshow
        slides={HOME_SLIDES}
        header={
          <div className="mx-auto flex w-full max-w-(--container-page) items-center justify-between">
            <BrandMark tone="inverse" />
          </div>
        }
      >
        <h1 className="max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-chalk drop-shadow-sm sm:text-4xl md:text-5xl">
          {es.home.headline}
        </h1>
        <Button
          variant="primary"
          className="px-7 text-base md:text-lg"
          onClick={() => navigate(targetPath, { direction: 'forward' })}
        >
          {es.home.cta}
        </Button>
      </HeroSlideshow>

      <footer className="on-dark flex flex-1 items-center bg-plum text-chalk">
        <div className="mx-auto grid w-full max-w-5xl items-center gap-8 pad-safe-x py-10 md:grid-cols-[auto_1fr] md:gap-12 md:py-14">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="text-sm font-medium tracking-wide text-lime">{es.home.badgeCaption}</span>
            <div
              aria-hidden
              className="relative flex size-24 items-center justify-center rounded-full border-2 border-lime/80 bg-plum-900/60 shadow-card"
            >
              <Search size={44} strokeWidth={2} className="text-chalk/90" />
              <PawPrint size={20} strokeWidth={2.2} className="absolute -translate-x-1 -translate-y-1 text-lime" />
            </div>
          </div>

          <div className="flex flex-col gap-3 text-center md:text-left">
            <h2 className="font-display text-2xl font-bold leading-snug tracking-tight text-lime md:text-3xl">
              {es.home.manifestoTitle}
            </h2>
            <p className="mx-auto max-w-[70ch] text-base leading-relaxed text-chalk/95 md:mx-0 md:text-lg">
              {es.home.manifestoBody}
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
