import { describe, expect, it } from 'vitest';
import { defaultPhotoAlt } from './photoAlt';

describe('defaultPhotoAlt', () => {
  it('builds the text of the data model example', () => {
    const alt = defaultPhotoAlt({
      name: 'Luna',
      species: 'dog',
      sex: 'female',
      lifeStage: 'adult',
      zoneName: 'ALBARRANCHO',
    });
    expect(alt).toBe('Luna, perra adulta en Albarrancho');
  });

  it('agrees with the gender of the animal', () => {
    const alt = defaultPhotoAlt({ name: 'Pipo', species: 'cat', sex: 'male', lifeStage: 'puppy', zoneName: 'SARCO' });
    expect(alt).toBe('Pipo, gato cachorro en Sarco');
  });
});
