import { Check, Copy, Lock } from 'lucide-react';
import { useState } from 'react';
import type { PetContact } from '../domain/types';
import { es } from '../i18n/es';
import { Button } from './Button';

type ContactCardProps =
  | { state: 'locked'; ownerName: string }
  | { state: 'visible' | 'own'; contact: PetContact };

function CopyButton({ value, what }: { value: string; what: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked; the text stays visible to copy by hand.
    }
  }
  return (
    <Button
      variant="ghost"
      aria-label={es.contact.copyLabel(what)}
      iconLeft={copied ? <Check aria-hidden size={18} /> : <Copy aria-hidden size={18} />}
      onClick={copy}
    >
      {copied ? es.contact.copied : es.contact.copy}
    </Button>
  );
}

/**
 * The only place where a contact is shown (02 §9, RN-006). The locked state has no contact prop,
 * so there is nothing to leak. «Own» is the owner viewing their own pet: no copy buttons.
 */
export function ContactCard(props: ContactCardProps) {
  return (
    <section
      aria-label={es.contact.title}
      className={`flex flex-col gap-2 rounded-card p-4 ring-1 ring-inset ${
        props.state === 'locked' ? 'bg-plum-100 ring-plum-300/50' : 'bg-chalk-200 ring-chalk-300'
      }`}
    >
      {props.state === 'locked' ? (
        <p className="flex items-center gap-3 font-medium text-plum">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-plum text-lime">
            <Lock aria-hidden size={18} />
          </span>
          {es.contact.locked(props.ownerName)}
        </p>
      ) : (
        <>
          {props.state === 'own' && <p className="text-ink-soft">{es.contact.own}</p>}
          <p className="font-bold">{props.contact.name}</p>
          {props.contact.phone && (
            <div className="flex flex-wrap items-center gap-2">
              <span>
                <span className="text-ink-soft">{es.contact.phone}: </span>
                {props.contact.phone}
              </span>
              {props.state === 'visible' && <CopyButton value={props.contact.phone} what={es.contact.phone.toLowerCase()} />}
            </div>
          )}
          {props.contact.email && (
            <div className="flex flex-wrap items-center gap-2">
              <span>
                <span className="text-ink-soft">{es.contact.email}: </span>
                {props.contact.email}
              </span>
              {props.state === 'visible' && <CopyButton value={props.contact.email} what={es.contact.email.toLowerCase()} />}
            </div>
          )}
        </>
      )}
    </section>
  );
}
