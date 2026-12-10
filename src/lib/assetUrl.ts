/** Resolves a bundled file (e.g. "seed/pets/pet-luna-1.jpg") against the app base, which differs on GitHub Pages. */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}

/** Address to show for a stored photo: bundled seed photos live under the app base, uploads are data URLs. */
export function photoUrl(photo: { kind: 'static' | 'data'; src: string }): string {
  return photo.kind === 'static' ? assetUrl(photo.src) : photo.src;
}
