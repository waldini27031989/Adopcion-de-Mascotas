import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { useSession } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { petService, type PetService } from '../../services';
import { PetForm } from './PetForm';
import { pageTitleClass } from '../../components/surfaces';

interface PublishPetPageProps {
  /** Where to go after publishing: «Mis mascotas». */
  myPetsPath: string;
  /** Replaceable in tests. */
  service?: PetService;
}

/** Publish a pet (RF-004): one screen, available and visible as soon as it is saved (RN-021). */
export function PublishPetPage({ myPetsPath, service = petService }: PublishPetPageProps) {
  const { user } = useSession();
  const navigate = useAnimatedNavigate();
  if (!user) return null;

  return (
    <section className="flex flex-col gap-4">
      <h1 className={pageTitleClass}>{es.petForm.publishTitle}</h1>
      <PetForm
        initial={{ contactName: user.name, contactPhone: user.phone ?? '', contactEmail: user.email ?? '' }}
        submitLabel={es.petForm.submit}
        onSubmit={(input, photos) => {
          const result = service.publish(user.id, input, photos);
          if (!result.ok) return result;
          navigate(myPetsPath, { state: { notice: es.petForm.published(result.pet.name) } });
          return { ok: true };
        }}
      />
    </section>
  );
}
