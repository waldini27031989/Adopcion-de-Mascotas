import type { LifeStage, Sex, Species } from '../domain/types';
import { toTitleCase } from '../domain/text';

// Spanish agrees in gender with the animal: perro/perra, cachorro/cachorra.
const SPECIES_NOUN: Record<Species, Record<Sex, string>> = {
  dog: { male: 'perro', female: 'perra' },
  cat: { male: 'gato', female: 'gata' },
};
const STAGE_ADJECTIVE: Record<LifeStage, Record<Sex, string>> = {
  puppy: { male: 'cachorro', female: 'cachorra' },
  young: { male: 'joven', female: 'joven' },
  adult: { male: 'adulto', female: 'adulta' },
  senior: { male: 'senior', female: 'senior' },
};

interface AltInput {
  name: string;
  species: Species;
  sex: Sex;
  lifeStage: LifeStage;
  zoneName: string;
}

/** Default alternative text of a photo, e.g. «Luna, perra adulta en Albarrancho» (03 §4.3, RNF-018). */
export function defaultPhotoAlt({ name, species, sex, lifeStage, zoneName }: AltInput): string {
  return `${name}, ${SPECIES_NOUN[species][sex]} ${STAGE_ADJECTIVE[lifeStage][sex]} en ${toTitleCase(zoneName)}`;
}
