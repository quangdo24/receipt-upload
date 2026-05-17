import { useState, type FormEvent } from 'react';
import type { Person } from '../types';
import { colorByKey } from '../lib/colors';

type Props = {
  people: Person[];
  onAdd: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
};

export default function PeopleCard({ people, onAdd, onRename, onRemove }: Props) {
  const [draft, setDraft] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setDraft('');
  }

  return (
    <section className="card p-6 md:p-8">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">2. Who&apos;s splitting?</h2>
          <p className="text-sm text-slate-500 mt-1">
            Add everyone who&apos;s chipping in. You can split items between any of them.
          </p>
        </div>
        <span className="chip bg-slate-100 text-slate-600">{people.length} people</span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          className="input"
          placeholder="Add a name (e.g. Sam)"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="btn-primary whitespace-nowrap">
          Add
        </button>
      </form>

      {people.length === 0 ? (
        <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
          Add at least two people to start splitting.
        </div>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-2">
          {people.map((person) => {
            const color = colorByKey(person.color);
            return (
              <li
                key={person.id}
                className={`flex items-center gap-3 rounded-xl border ${color.border} ${color.bg} px-3 py-2`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${color.dot}`} />
                <input
                  className={`flex-1 bg-transparent font-medium ${color.text} focus:outline-none`}
                  value={person.name}
                  onChange={(e) => onRename(person.id, e.target.value)}
                />
                <button
                  type="button"
                  className="text-slate-400 hover:text-red-600 transition"
                  onClick={() => onRemove(person.id)}
                  aria-label={`Remove ${person.name}`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
