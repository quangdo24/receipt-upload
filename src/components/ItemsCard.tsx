import { useState, type FormEvent } from 'react';
import type { Item, Person } from '../types';
import { colorByKey } from '../lib/colors';
import { formatCurrency } from '../lib/split';

type Props = {
  items: Item[];
  people: Person[];
  tax: number;
  tip: number;
  onTaxChange: (n: number) => void;
  onTipChange: (n: number) => void;
  onItemUpdate: (id: string, patch: Partial<Item>) => void;
  onItemAdd: (name: string, price: number) => void;
  onItemRemove: (id: string) => void;
  onToggleAssignment: (itemId: string, personId: string) => void;
  onAssignAll: (itemId: string) => void;
  onClearAssignments: (itemId: string) => void;
};

export default function ItemsCard({
  items,
  people,
  tax,
  tip,
  onTaxChange,
  onTipChange,
  onItemUpdate,
  onItemAdd,
  onItemRemove,
  onToggleAssignment,
  onAssignAll,
  onClearAssignments,
}: Props) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  const subtotal = items.reduce((s, i) => s + i.price, 0);
  const grandTotal = subtotal + tax + tip;

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(price);
    if (!name.trim() || Number.isNaN(parsed)) return;
    onItemAdd(name.trim(), parsed);
    setName('');
    setPrice('');
  }

  return (
    <section className="card p-6 md:p-8">
      <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">3. Assign items</h2>
          <p className="text-sm text-slate-500 mt-1">
            Tap a person on each item to say who ordered it. Shared? Pick multiple. Unassigned
            items are split evenly.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="text-right">
            <div className="text-slate-500">Subtotal</div>
            <div className="font-semibold text-slate-900">{formatCurrency(subtotal)}</div>
          </div>
          <div className="text-right">
            <div className="text-slate-500">Total</div>
            <div className="font-semibold text-brand-700">{formatCurrency(grandTotal)}</div>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 mb-4">
          No items yet. Upload a receipt above, or add items manually.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 mb-4">
          {items.map((item) => {
            const allSelected = item.assignedTo.length === people.length && people.length > 0;
            return (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <input
                    className="input flex-1"
                    value={item.name}
                    onChange={(e) => onItemUpdate(item.id, { name: e.target.value })}
                  />
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      className="input pl-6 w-28 text-right"
                      value={item.price}
                      onChange={(e) =>
                        onItemUpdate(item.id, { price: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="text-slate-400 hover:text-red-600 transition p-2"
                    onClick={() => onItemRemove(item.id)}
                    aria-label="Remove item"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                </div>

                {people.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {people.map((person) => {
                      const color = colorByKey(person.color);
                      const isOn = item.assignedTo.includes(person.id);
                      return (
                        <button
                          key={person.id}
                          type="button"
                          onClick={() => onToggleAssignment(item.id, person.id)}
                          className={`chip border transition ${
                            isOn
                              ? `${color.bg} ${color.text} ${color.border}`
                              : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${color.dot}`} />
                          {person.name}
                        </button>
                      );
                    })}
                    <div className="ml-auto flex items-center gap-1">
                      <button
                        type="button"
                        className="text-xs text-slate-500 hover:text-brand-600 px-2 py-1 rounded-md hover:bg-brand-50"
                        onClick={() =>
                          allSelected ? onClearAssignments(item.id) : onAssignAll(item.id)
                        }
                      >
                        {allSelected ? 'Clear' : 'Everyone'}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={handleAdd} className="grid grid-cols-[1fr_120px_auto] gap-2 mb-5">
        <input
          className="input"
          placeholder="Add an item (e.g. Iced latte)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
            $
          </span>
          <input
            type="number"
            step="0.01"
            className="input pl-6 text-right"
            placeholder="0.00"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-secondary">
          Add item
        </button>
      </form>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tax</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
              $
            </span>
            <input
              type="number"
              step="0.01"
              className="input pl-6"
              value={tax}
              onChange={(e) => onTaxChange(parseFloat(e.target.value) || 0)}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Distributed in proportion to each person&apos;s subtotal.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tip (optional)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
              $
            </span>
            <input
              type="number"
              step="0.01"
              className="input pl-6"
              value={tip}
              onChange={(e) => onTipChange(parseFloat(e.target.value) || 0)}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Also distributed proportionally to each person&apos;s subtotal.
          </p>
        </div>
      </div>
    </section>
  );
}
