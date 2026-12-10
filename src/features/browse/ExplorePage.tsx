import { es } from '../../i18n/es';

/** Placeholder of the Explore screen; the catalog replaces it in IMP-12. */
export function ExplorePage() {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="font-display text-3xl font-extrabold text-plum">{es.explore.title}</h1>
      <p className="text-ink-soft">{es.explore.soon}</p>
    </section>
  );
}
