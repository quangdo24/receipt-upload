import { useMemo, useState, useEffect } from 'react';
import UploadCard from './components/UploadCard';
import PeopleCard from './components/PeopleCard';
import ItemsCard from './components/ItemsCard';
import SummaryCard from './components/SummaryCard';
import SettingsModal from './components/SettingsModal';
import type { Item, Person } from './types';
import { computeTotals } from './lib/split';
import { nextColorKey } from './lib/colors';
import type { ParsedReceipt } from './lib/parseReceipt';
import { getStoredApiKey, type VisionProvider } from './lib/aiVision';

let idCounter = 0;
function nextId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export default function App() {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [tax, setTax] = useState(0);
  const [tip, setTip] = useState(0);
  const [rawOcrText, setRawOcrText] = useState<string>('');
  const [provider, setProvider] = useState<VisionProvider | 'tesseract'>('tesseract');
  const [showSettings, setShowSettings] = useState(false);

  // Initialize provider based on stored Gemini API key
  useEffect(() => {
    if (getStoredApiKey('gemini')) {
      setProvider('gemini');
    }
  }, []);

  const handleParsed = (parsed: ParsedReceipt, rawText: string) => {
    setItems(parsed.items);
    setTax(parsed.tax);
    setTip(parsed.tip);
    setRawOcrText(rawText);
  };

  const handleAddPerson = (name: string) => {
    setPeople((prev) => [
      ...prev,
      {
        id: nextId('p'),
        name,
        color: nextColorKey(prev.map((p) => p.color)),
      },
    ]);
  };

  const handleRenamePerson = (id: string, name: string) => {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const handleRemovePerson = (id: string) => {
    setPeople((prev) => prev.filter((p) => p.id !== id));
    setItems((prev) =>
      prev.map((i) => ({ ...i, assignedTo: i.assignedTo.filter((pid) => pid !== id) })),
    );
  };

  const handleItemUpdate = (id: string, patch: Partial<Item>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const handleItemAdd = (name: string, price: number) => {
    setItems((prev) => [...prev, { id: nextId('item'), name, price, assignedTo: [] }]);
  };

  const handleItemRemove = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleToggleAssignment = (itemId: string, personId: string) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== itemId) return i;
        const has = i.assignedTo.includes(personId);
        return {
          ...i,
          assignedTo: has
            ? i.assignedTo.filter((p) => p !== personId)
            : [...i.assignedTo, personId],
        };
      }),
    );
  };

  const handleAssignAll = (itemId: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, assignedTo: people.map((p) => p.id) } : i)),
    );
  };

  const handleClearAssignments = (itemId: string) => {
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, assignedTo: [] } : i)));
  };

  const totals = useMemo(
    () => computeTotals(items, people, tax, tip),
    [items, people, tax, tip],
  );

  const grandTotal = useMemo(
    () => items.reduce((s, i) => s + i.price, 0) + tax + tip,
    [items, tax, tip],
  );

  const handleReset = () => {
    setImageDataUrl(null);
    setItems([]);
    setPeople([]);
    setTax(0);
    setTip(0);
    setRawOcrText('');
  };

  return (
    <div className="min-h-screen">
      <header className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-soft">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 2h16v20l-2-1.5L16 22l-2-1.5L12 22l-2-1.5L8 22l-2-1.5L4 22z" />
                <line x1="8" y1="7" x2="16" y2="7" />
                <line x1="8" y1="11" x2="16" y2="11" />
                <line x1="8" y1="15" x2="13" y2="15" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 leading-tight">
                Receipt Splitter
              </h1>
              <p className="text-sm text-slate-500">
                Fair splits, item by item — with tax shared proportionally.
              </p>
            </div>
          </div>
          {(items.length > 0 || people.length > 0 || imageDataUrl) && (
            <button type="button" className="btn-ghost text-sm" onClick={handleReset}>
              Start over
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 space-y-5">
        <UploadCard
          imageDataUrl={imageDataUrl}
          onImageChange={setImageDataUrl}
          onParsed={handleParsed}
          provider={provider}
          onOpenSettings={() => setShowSettings(true)}
        />

        <PeopleCard
          people={people}
          onAdd={handleAddPerson}
          onRename={handleRenamePerson}
          onRemove={handleRemovePerson}
        />

        <ItemsCard
          items={items}
          people={people}
          tax={tax}
          tip={tip}
          onTaxChange={setTax}
          onTipChange={setTip}
          onItemUpdate={handleItemUpdate}
          onItemAdd={handleItemAdd}
          onItemRemove={handleItemRemove}
          onToggleAssignment={handleToggleAssignment}
          onAssignAll={handleAssignAll}
          onClearAssignments={handleClearAssignments}
        />

        {rawOcrText && (
          <details className="card p-6">
            <summary className="cursor-pointer text-sm font-medium text-slate-600 hover:text-brand-600">
              🔍 Debug: View raw OCR text
            </summary>
            <pre className="mt-4 p-4 bg-slate-50 rounded-lg text-xs text-slate-700 overflow-x-auto whitespace-pre-wrap border border-slate-200">
              {rawOcrText}
            </pre>
          </details>
        )}

        <SummaryCard totals={totals} tax={tax} tip={tip} grandTotal={grandTotal} />

        <footer className="text-center text-xs text-slate-400 pt-2">
          {provider === 'tesseract'
            ? 'Receipts are processed entirely in your browser. Nothing leaves your device.'
            : 'Using AI vision for best accuracy. Receipt images are sent to the API provider.'}
        </footer>
      </main>

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        currentProvider={provider}
        onProviderChange={setProvider}
      />
    </div>
  );
}
