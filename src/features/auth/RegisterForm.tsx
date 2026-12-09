import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import type { User } from '../../domain/types';
import type { UserFormField } from '../../domain/validation/user';
import type { FieldErrorCode } from '../../domain/validation/result';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services';

interface RegisterFormProps {
  auth: AuthService;
  onCancel: () => void;
}

type Failure = {
  errors: Partial<Record<UserFormField, FieldErrorCode>>;
  existingUser?: User;
};

const FIELD_ORDER: UserFormField[] = ['name', 'phone', 'email', 'contact'];

function messageFor(field: UserFormField, code: FieldErrorCode | undefined): string | undefined {
  if (!code) return undefined;
  const byCode = es.auth.errors[field] as Partial<Record<FieldErrorCode, string>>;
  return byCode[code] ?? es.validation[code];
}

/** Registration form (RF-002): name plus a phone and/or an email. Signs in on success. */
export function RegisterForm({ auth, onCancel }: RegisterFormProps) {
  const [values, setValues] = useState({ name: '', phone: '', email: '' });
  const [failure, setFailure] = useState<Failure | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = auth.register(values);
    if (result.ok) return; // the session is open: the access screen redirects by itself
    setFailure({ errors: result.errors, existingUser: result.existingUser });
    // Move focus to the first field with a problem; a contact error points at the phone field.
    const first = FIELD_ORDER.find((field) => result.errors[field]);
    const target = first === 'contact' ? 'phone' : first;
    const field = target ? event.currentTarget.elements.namedItem(target) : null;
    if (field instanceof HTMLElement) field.focus();
  }

  const errors = failure?.errors ?? {};
  const contactError = messageFor('contact', errors.contact);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="font-bold text-danger">
          {es.auth.errorSummary}
        </p>
      )}
      <Field
        label={es.auth.fields.name}
        required
        autoComplete="name"
        name="name"
        value={values.name}
        onChange={(e) => setValues({ ...values, name: e.target.value })}
        error={messageFor('name', errors.name)}
      />
      <Field
        label={es.auth.fields.phone}
        type="tel"
        autoComplete="tel"
        name="phone"
        value={values.phone}
        onChange={(e) => setValues({ ...values, phone: e.target.value })}
        hint={es.auth.registerHint}
        error={messageFor('phone', errors.phone) ?? contactError}
      />
      <Field
        label={es.auth.fields.email}
        type="email"
        autoComplete="email"
        name="email"
        value={values.email}
        onChange={(e) => setValues({ ...values, email: e.target.value })}
        error={messageFor('email', errors.email)}
      />
      {failure?.existingUser && (
        <Button variant="secondary" onClick={() => auth.signIn(failure.existingUser!.id)}>
          {es.auth.enterAs(failure.existingUser.name)}
        </Button>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel}>
          {es.auth.cancel}
        </Button>
        <Button type="submit">{es.auth.submit}</Button>
      </div>
    </form>
  );
}
