/** Resolves a bundled file (e.g. "seed/pets/pet-luna-1.jpg") against the app base, which differs on GitHub Pages. */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
