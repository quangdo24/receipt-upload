import type { Item } from '../types';

const SKIP_KEYWORDS = [
  'subtotal', 'sub total', 'sub-total',
  'total', 'balance due', 'amount due', 'grand total',
  'tax', 'gst', 'hst', 'pst', 'vat',
  'tip', 'gratuity',
  'change', 'cash', 'credit', 'debit', 'visa', 'mastercard', 'amex', 'discover',
  'tender', 'paid', 'payment',
  'auth', 'approval', 'ref #', 'reference',
  'thank you', 'thanks',
  'card', 'account',
];

const TAX_KEYWORDS = ['tax', 'gst', 'hst', 'pst', 'vat'];
const TIP_KEYWORDS = ['tip', 'gratuity'];
const TOTAL_KEYWORDS = ['total', 'amount due', 'balance due', 'grand total'];

/** Extract the trailing price from a line, if any. */
function extractPrice(line: string): number | null {
  // Match a number with optional decimals near the end of the line.
  // Allow optional $, optional leading sign, optional trailing letter (T/F = taxable flag).
  // Accepts: 5, 5.0, 5.00, 5.99, $10, $10.50, etc.
  const match = line.match(/(-?\$?\s*\d{1,6}(?:[.,]\d{1,2})?)\s*[A-Z]?\s*$/);
  if (!match) return null;
  const cleaned = match[1].replace(/[$\s]/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  if (Number.isNaN(num)) return null;
  return num;
}

function lineContains(line: string, keywords: string[]): boolean {
  const lower = line.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

function cleanName(rawLine: string, priceText: string): string {
  // Remove the trailing price portion from the name.
  let name = rawLine.replace(priceText, '').trim();
  // Drop obvious quantity prefixes like "2 @ 3.99" or trailing tax flags.
  name = name.replace(/\s+[A-Z]$/, '');
  // Collapse whitespace.
  name = name.replace(/\s{2,}/g, ' ').trim();
  return name;
}

export type ParsedReceipt = {
  items: Item[];
  tax: number;
  tip: number;
  total: number | null;
};

let idCounter = 0;
function nextId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export function parseReceiptText(text: string): ParsedReceipt {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const items: Item[] = [];
  let tax = 0;
  let tip = 0;
  let total: number | null = null;

  for (const line of lines) {
    const priceMatch = line.match(/(-?\$?\s*\d{1,6}(?:[.,]\d{1,2})?)\s*[A-Z]?\s*$/);
    if (!priceMatch) continue;
    const price = extractPrice(line);
    if (price === null) continue;

    if (lineContains(line, TAX_KEYWORDS)) {
      tax += price;
      continue;
    }
    if (lineContains(line, TIP_KEYWORDS)) {
      tip += price;
      continue;
    }
    if (lineContains(line, TOTAL_KEYWORDS)) {
      total = price;
      continue;
    }
    if (lineContains(line, SKIP_KEYWORDS)) {
      continue;
    }

    const name = cleanName(line, priceMatch[0]);
    if (!name || name.length < 1) continue;
    // Skip lines that are ONLY numbers/punctuation (phone numbers, dates, etc).
    if (/^[\d\s.\-/:()]+$/.test(name)) continue;

    items.push({
      id: nextId('item'),
      name,
      price,
      assignedTo: [],
    });
  }

  return { items, tax, tip, total };
}
