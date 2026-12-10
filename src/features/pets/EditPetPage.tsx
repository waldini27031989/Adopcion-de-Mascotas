import { PawPrint } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { EmptyState } from '../../components/EmptyState';
import { pageTitleClass } from '../../components/surfaces';
import type { Pet } from '../../domain/types';
import { useSession } from '../../hooks/sessionContext';
import { usePetWithPhotos, type PetWithPhotos } from '../../hooks/usePets';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import { petService, type PetService, type PhotoChange } from '../../services';
import { PetForm, type PetFormValues } from './PetForm';

interface EditPetPageProps {
  /** Where to go after saving, and from the «not found» message: «Mis mascotas». */
  myPetsPath: string;
  /** Replaceable in tests. */
  service?: PetService;
}

const toFormValues = (pet: Pet): PetFormValues => ({
  name: pet.name,
  species: pet.species,
  lifeStage: pet.lifeStage,
  sex: pet.sex,
  description: pet.description,
  zoneId: pet.zoneId,
  contactName: pet.contact.name,
  contactPhone: pet.contact.phone ?? '',
  contactEmail: pet.contact.email ?? '',
  size: pet.size ?? '',
  vaccinated: pet.vaccinated ?? '',
  sterilized: pet.sterilized ?? '',
  goodWithKids: pet.goodWithKids ?? '',
  goodWithPets: pet.goodWithPets ?? '',
});

/**
 * Edit a pet of the user (RF-005). The form works on the pet as it was when opened; saving checks
 * that version, so a change made in another tab is never overwritten silently (RN-018, RF-023).
 */
export function EditPetPage({ myPetsPath, service = petService }: EditPetPageProps) {
  const { id } = useParams();
  const { user } = useSession();
  const navigate = useAnimatedNavigate();
  const live = usePetWithPhotos(id);
  // Frozen at the first render with data: later changes from other tabs must not move the base version.
  const [opened, setOpened] = useState<PetWithPhotos | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [conflict, setConflict] = useState(false);

  if (opened === null && live && live.pet.ownerId === user?.id) setOpened(live);
  if (!user) return null;

  if (!opened) {
    return (
      <EmptyState
        icon={PawPrint}
        title={es.editPet.notFoundTitle}
        text={es.editPet.notFoundText}
        action={<Button onClick={() => navigate(myPetsPath)}>{es.editPet.back}</Button>}
      />
    );
  }

  const { pet, photos } = opened;

  function loadCurrent() {
    if (live) setOpened(live);
    setFormKey((key) => key + 1);
    setConflict(false);
  }

  return (
    <section className="flex flex-col gap-4">
      <h1 className={pageTitleClass}>{es.editPet.title(pet.name)}</h1>
      <PetForm
        key={formKey}
        initial={toFormValues(pet)}
        initialPhotos={photos.map((photo) => ({ key: photo.id, src: photoUrl(photo) }))}
        submitLabel={es.editPet.submit}
        onConflict={() => setConflict(true)}
        onSubmit={(input, draft) => {
          const changes: PhotoChange[] = draft.map((photo) =>
            photos.some((p) => p.id === photo.key)
              ? { kind: 'keep', photoId: photo.key }
              : { kind: 'add', src: photo.src },
          );
          const result = service.update(user.id, pet.id, pet.version, input, changes);
          if (!result.ok) return result;
          navigate(myPetsPath, { state: { notice: es.editPet.saved(result.pet.name) } });
          return { ok: true };
        }}
      />
      <AnimatePresence>{conflict && (
        <Dialog title={es.editPet.conflictTitle} closeLabel={es.myPets.closeDialog} onClose={() => setConflict(false)}>
          <p className="mb-6">{es.editPet.conflictText}</p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setConflict(false)}>
              {es.editPet.keepEditing}
            </Button>
            <Button onClick={loadCurrent}>{es.editPet.loadCurrent}</Button>
          </div>
        </Dialog>
      )}</AnimatePresence>
    </section>
  );
}
