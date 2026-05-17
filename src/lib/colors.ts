export type PaletteEntry = {
  key: string;
  bg: string;
  bgSolid: string;
  text: string;
  ring: string;
  dot: string;
  border: string;
};

export const PERSON_PALETTE: PaletteEntry[] = [
  { key: 'rose', bg: 'bg-rose-100', bgSolid: 'bg-rose-500', text: 'text-rose-700', ring: 'ring-rose-400', dot: 'bg-rose-500', border: 'border-rose-300' },
  { key: 'amber', bg: 'bg-amber-100', bgSolid: 'bg-amber-500', text: 'text-amber-700', ring: 'ring-amber-400', dot: 'bg-amber-500', border: 'border-amber-300' },
  { key: 'emerald', bg: 'bg-emerald-100', bgSolid: 'bg-emerald-500', text: 'text-emerald-700', ring: 'ring-emerald-400', dot: 'bg-emerald-500', border: 'border-emerald-300' },
  { key: 'sky', bg: 'bg-sky-100', bgSolid: 'bg-sky-500', text: 'text-sky-700', ring: 'ring-sky-400', dot: 'bg-sky-500', border: 'border-sky-300' },
  { key: 'violet', bg: 'bg-violet-100', bgSolid: 'bg-violet-500', text: 'text-violet-700', ring: 'ring-violet-400', dot: 'bg-violet-500', border: 'border-violet-300' },
  { key: 'pink', bg: 'bg-pink-100', bgSolid: 'bg-pink-500', text: 'text-pink-700', ring: 'ring-pink-400', dot: 'bg-pink-500', border: 'border-pink-300' },
  { key: 'lime', bg: 'bg-lime-100', bgSolid: 'bg-lime-500', text: 'text-lime-700', ring: 'ring-lime-400', dot: 'bg-lime-500', border: 'border-lime-300' },
  { key: 'cyan', bg: 'bg-cyan-100', bgSolid: 'bg-cyan-500', text: 'text-cyan-700', ring: 'ring-cyan-400', dot: 'bg-cyan-500', border: 'border-cyan-300' },
];

export function colorByKey(key: string): PaletteEntry {
  return PERSON_PALETTE.find((c) => c.key === key) ?? PERSON_PALETTE[0];
}

export function nextColorKey(usedKeys: string[]): string {
  const available = PERSON_PALETTE.find((c) => !usedKeys.includes(c.key));
  if (available) return available.key;
  return PERSON_PALETTE[usedKeys.length % PERSON_PALETTE.length].key;
}
