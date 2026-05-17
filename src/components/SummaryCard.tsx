import { useState } from 'react';
import type { PersonTotal } from '../types';
import { colorByKey } from '../lib/colors';
import { formatCurrency } from '../lib/split';

type Props = {
  totals: PersonTotal[];
  tax: number;
  tip: number;
  grandTotal: number;
};

export default function SummaryCard({ totals, tax, tip, grandTotal }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (totals.length === 0) {
    return (
      <section className="card p-6 md:p-8">
        <h2 className="text-xl font-semibold text-slate-900">4. The split</h2>
        <p className="text-sm text-slate-500 mt-1">
          Add people and items above to see who owes what.
        </p>
      </section>
    );
  }

  const computedTotal = totals.reduce((s, t) => s + t.total, 0);

  return (
    <section className="card p-6 md:p-8">
      <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">4. The split</h2>
          <p className="text-sm text-slate-500 mt-1">
            Tax {formatCurrency(tax)}
            {tip > 0 ? ` · Tip ${formatCurrency(tip)}` : ''} · Grand total{' '}
            <span className="font-semibold text-slate-700">{formatCurrency(grandTotal)}</span>
          </p>
        </div>
        <div className="chip bg-brand-50 text-brand-700 border border-brand-100">
          Sums to {formatCurrency(computedTotal)}
        </div>
      </div>

      <ul className="space-y-3">
        {totals.map((t) => {
          const color = colorByKey(t.person.color);
          const isOpen = expanded === t.person.id;
          return (
            <li
              key={t.person.id}
              className={`rounded-xl border ${color.border} ${color.bg} overflow-hidden`}
            >
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : t.person.id)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
              >
                <span className={`w-3 h-3 rounded-full ${color.dot}`} />
                <span className={`font-medium ${color.text} flex-1`}>{t.person.name}</span>
                <span className="text-right">
                  <span className={`block font-semibold ${color.text}`}>
                    {formatCurrency(t.total)}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {formatCurrency(t.subtotal)} + {formatCurrency(t.taxShare)} tax
                    {t.tipShare > 0 ? ` + ${formatCurrency(t.tipShare)} tip` : ''}
                  </span>
                </span>
                <svg
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {isOpen && (
                <div className="bg-white/70 border-t border-white/40 px-4 py-3">
                  {t.items.length === 0 ? (
                    <p className="text-sm text-slate-500">No items assigned.</p>
                  ) : (
                    <ul className="text-sm divide-y divide-slate-100">
                      {t.items.map(({ item, share }) => (
                        <li key={item.id} className="flex justify-between py-1.5">
                          <span className="text-slate-700">
                            {item.name}
                            {item.assignedTo.length !== 1 && (
                              <span className="text-xs text-slate-400 ml-1.5">
                                (
                                {item.assignedTo.length === 0
                                  ? 'shared'
                                  : `1 / ${item.assignedTo.length}`}
                                )
                              </span>
                            )}
                          </span>
                          <span className="font-medium text-slate-800">
                            {formatCurrency(share)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
