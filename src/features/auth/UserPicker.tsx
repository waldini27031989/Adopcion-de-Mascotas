import { ChevronRight } from 'lucide-react';
import { cardClass, cardLiftClass } from '../../components/surfaces';
import type { User } from '../../domain/types';
import { es } from '../../i18n/es';

interface UserPickerProps {
  users: readonly User[];
  /** Pets published by each user id. */
  petCounts: ReadonlyMap<string, number>;
  onPick: (user: User) => void;
}

/** List of existing users to enter as (RF-001). */
export function UserPicker({ users, petCounts, onPick }: UserPickerProps) {
  if (users.length === 0) return <p className="text-ink-soft">{es.auth.noUsers}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {users.map((user) => {
        const count = petCounts.get(user.id) ?? 0;
        return (
          <li key={user.id}>
            <button
              type="button"
              onClick={() => onPick(user)}
              className={`group flex min-h-14 w-full items-center gap-3.5 p-3.5 text-left ${cardClass} ${cardLiftClass} active:translate-y-0 active:shadow-card`}
            >
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-plum font-display text-lg font-extrabold text-lime ring-plum-500 transition-shadow duration-(--duration-base) group-hover:ring-2 group-hover:ring-offset-2 group-hover:ring-offset-surface"
              >
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="flex flex-col">
                <span className="font-bold text-ink">{user.name}</span>
                <span className="text-sm font-medium text-ink-soft">
                  {count === 0 ? es.auth.noPets : es.auth.petCount(count)}
                </span>
              </span>
              <ChevronRight
                aria-hidden
                size={20}
                className="ml-auto text-plum-300 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:text-plum"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
