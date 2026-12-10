import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { cardClass } from '../../components/surfaces';
import { RadioChips } from '../../components/RadioChips';
import { Select } from '../../components/Select';
import { Textarea } from '../../components/Textarea';
import { ZoneCombobox } from '../../components/ZoneCombobox';
import { getZoneById, searchZones } from '../../data/zones';
import { DomainError } from '../../domain/errors';
import { LIFE_STAGES, SEXES, SIZES, SPECIES, TRI_STATES } from '../../domain/types';
import { validatePetForm, type PetFormField, type PetFormInput } from '../../domain/validation/pet';
import type { FieldErrorCode, FieldErrors } from '../../domain/validation/result';
import { es } from '../../i18n/es';
import type { PublishField } from '../../services';
import { PhotoUploader, type DraftPhoto } from './PhotoUploader';

export type PetFormOutcome = { ok: true } | { ok: false; errors: FieldErrors<PublishField> };

/** What the user types; everything is text until the validator reads it. */
export interface PetFormValues {
  name: string;
  species: string;
  lifeStage: string;
  sex: string;
  description: string;
  zoneId: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  size: string;
  vaccinated: string;
  sterilized: string;
  goodWithKids: string;
  goodWithPets: string;
}

interface PetFormProps {
  /** Starting values; the contact is proposed from the user's profile (D-26). */
  initial: Partial<PetFormValues>;
  /** Photos the form starts with (editing). */
  initialPhotos?: DraftPhoto[];
  submitLabel: string;
  /** Called when saving fails because the record changed elsewhere (RN-018); the page decides what to offer. */
  onConflict?: () => void;
  /** Runs once the form passes its own checks; may throw DomainError (e.g. storage_full). */
  onSubmit(input: PetFormInput, photos: readonly DraftPhoto[]): PetFormOutcome;
}

const EMPTY: PetFormValues = {
  name: '',
  species: '',
  lifeStage: '',
  sex: '',
  description: '',
  zoneId: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  size: '',
  vaccinated: '',
  sterilized: '',
  goodWithKids: '',
  goodWithPets: '',
};

const toOptions = <T extends string>(values: readonly T[], labels: Record<T, string>) =>
  values.map((value) => ({ value, label: labels[value] }));

function messageFor(field: string, code: FieldErrorCode | undefined): string | undefined {
  if (!code) return undefined;
  return es.petForm.errors[field]?.[code] ?? es.validation[code];
}

/** Single-screen publish/edit form (RF-004, RNF-015). The first photo is the cover. */
export function PetForm({ initial, initialPhotos = [], submitLabel, onConflict, onSubmit }: PetFormProps) {
  const [values, setValues] = useState<PetFormValues>({ ...EMPTY, ...initial });
  const [photos, setPhotos] = useState<DraftPhoto[]>(initialPhotos);
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors<PublishField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  const localErrors = useMemo<FieldErrors<PublishField>>(() => {
    const checked = validatePetForm(values);
    const errors: FieldErrors<PublishField> = checked.ok ? {} : { ...checked.errors };
    if (photos.length === 0) errors.photos = 'required';
    return errors;
  }, [values, photos]);
  const errors = { ...localErrors, ...serverErrors };

  // Errors show once the field was left or a submit was tried (04 §9.7).
  const touch = (field: string) => setTouched((current) => new Set(current).add(field));
  const shown = (field: PublishField) =>
    submitted || touched.has(field) ? messageFor(field, errors[field]) : undefined;
  const set = (field: keyof PetFormValues) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setServerErrors((current) =>
      current[field as PetFormField] ? { ...current, [field]: undefined } : current,
    );
  };
  const text = (field: keyof PetFormValues) => ({
    name: field,
    value: values[field],
    onChange: (event: { target: { value: string } }) => set(field)(event.target.value),
    onBlur: () => touch(field),
  });

  // Moves focus to the first invalid control once the errors are in the page.
  useEffect(() => {
    if (focusRequest === 0) return;
    const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const target = invalid?.matches('fieldset')
      ? invalid.querySelector<HTMLElement>('input:not([type="file"]), button, select')
      : invalid;
    target?.focus();
  }, [focusRequest]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);
    if (Object.values(localErrors).some(Boolean)) {
      setFocusRequest((n) => n + 1);
      return;
    }
    try {
      const outcome = onSubmit(values, photos);
      if (!outcome.ok) {
        setServerErrors(outcome.errors);
        setFocusRequest((n) => n + 1);
      }
    } catch (error) {
      // The form keeps everything that was typed (RNF-033).
      if (error instanceof DomainError && error.code === 'version_conflict' && onConflict) {
        onConflict();
      } else if (error instanceof DomainError) {
        setFormError(error.code === 'storage_full' ? es.photos.storageFull : es.errors[error.code]);
      } else {
        setFormError(es.startup.unexpectedText);
      }
    }
  }

  const hasErrors = submitted && Object.values(errors).some(Boolean);
  const triOptions = toOptions(TRI_STATES, es.triState);
  const optionalSelect = (field: 'vaccinated' | 'sterilized' | 'goodWithKids' | 'goodWithPets') => (
    <Select
      label={es.petForm.fields[field]}
      placeholder={es.petForm.unspecified}
      options={triOptions}
      value={values[field]}
      onChange={(e) => set(field)(e.target.value)}
    />
  );

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-6">
      {(hasErrors || formError) && (
        <div className="grid gap-3">
          {hasErrors && <Banner tone="error">{es.petForm.errorSummary}</Banner>}
          {formError && <Banner tone="error">{formError}</Banner>}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <section className={`grid gap-3 p-5 ${cardClass} md:col-start-2 md:row-span-4 md:row-start-1`}>
          <h2 className="font-display text-xl font-semibold tracking-tight text-plum">{es.petForm.sections.photos}</h2>
          <PhotoUploader
            photos={photos}
            onChange={(next) => {
              setPhotos(next);
              touch('photos');
            }}
            error={shown('photos')}
          />
        </section>

        <section className={`grid gap-4 p-5 ${cardClass} md:col-start-1`}>
          <h2 className="font-display text-xl font-semibold tracking-tight text-plum">{es.petForm.sections.about}</h2>
          <Field
            label={es.petForm.fields.name}
            required
            autoComplete="off"
            {...text('name')}
            error={shown('name')}
          />
          <RadioChips
            label={es.petForm.fields.species}
            required
            options={toOptions(SPECIES, es.species)}
            value={values.species}
            onChange={(v) => {
              set('species')(v);
              touch('species');
            }}
            error={shown('species')}
          />
          <RadioChips
            label={es.petForm.fields.lifeStage}
            required
            options={toOptions(LIFE_STAGES, es.lifeStage)}
            value={values.lifeStage}
            onChange={(v) => {
              set('lifeStage')(v);
              touch('lifeStage');
            }}
            error={shown('lifeStage')}
          />
          <RadioChips
            label={es.petForm.fields.sex}
            required
            options={toOptions(SEXES, es.sex)}
            value={values.sex}
            onChange={(v) => {
              set('sex')(v);
              touch('sex');
            }}
            error={shown('sex')}
          />
          <Textarea
            label={es.petForm.fields.description}
            required
            hint={es.petForm.descriptionHint}
            {...text('description')}
            error={shown('description')}
          />
        </section>

        <section className={`grid gap-4 p-5 ${cardClass} md:col-start-1`}>
          <h2 className="font-display text-xl font-semibold tracking-tight text-plum">{es.petForm.sections.where}</h2>
          <ZoneCombobox
            label={es.petForm.fields.zone}
            required
            hint={es.petForm.zoneHint}
            value={values.zoneId}
            onChange={set('zoneId')}
            onBlur={() => touch('zoneId')}
            search={searchZones}
            getZone={getZoneById}
            error={shown('zoneId')}
          />
        </section>

        <section className={`grid gap-4 p-5 ${cardClass} md:col-start-1`}>
          <h2 className="font-display text-xl font-semibold tracking-tight text-plum">{es.petForm.sections.contact}</h2>
          <p className="text-hint font-medium text-ink-soft">{es.petForm.contactHint}</p>
          <Field
            label={es.petForm.fields.contactName}
            required
            autoComplete="off"
            {...text('contactName')}
            error={shown('contactName')}
          />
          <Field
            label={es.petForm.fields.contactPhone}
            type="tel"
            autoComplete="off"
            {...text('contactPhone')}
            error={shown('contactPhone') ?? shown('contact')}
          />
          <Field
            label={es.petForm.fields.contactEmail}
            type="email"
            autoComplete="off"
            {...text('contactEmail')}
            error={shown('contactEmail')}
          />
        </section>

        <details className={`grid gap-4 p-5 ${cardClass} md:col-start-1`}>
          <summary className="min-h-11 cursor-pointer font-display text-xl font-semibold tracking-tight text-plum">
            {es.petForm.sections.details}
          </summary>
          <div className="mt-3 grid gap-4">
            <Select
              label={es.petForm.fields.size}
              placeholder={es.petForm.unspecified}
              options={toOptions(SIZES, es.size)}
              value={values.size}
              onChange={(e) => set('size')(e.target.value)}
            />
            {optionalSelect('vaccinated')}
            {optionalSelect('sterilized')}
            {optionalSelect('goodWithKids')}
            {optionalSelect('goodWithPets')}
          </div>
        </details>
      </div>

      <div className="sticky bottom-(--bottom-bar,0px) -mx-4 bg-chalk px-4 py-3 md:static md:mx-0 md:px-0">
        <Button type="submit" className="w-full md:w-auto">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
