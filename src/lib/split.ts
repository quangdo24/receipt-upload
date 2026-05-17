import type { Item, Person, PersonTotal } from '../types';

/**
 * Compute each person's portion of a receipt.
 *
 * - Items with one assignee go entirely to that person.
 * - Items with multiple assignees split evenly among them.
 * - Items with no assignees split evenly among everyone (treated as shared).
 * - Tax and tip are distributed proportionally to each person's subtotal.
 */
export function computeTotals(
  items: Item[],
  people: Person[],
  tax: number,
  tip: number,
): PersonTotal[] {
  const totals: Record<string, PersonTotal> = {};
  for (const person of people) {
    totals[person.id] = {
      person,
      subtotal: 0,
      taxShare: 0,
      tipShare: 0,
      total: 0,
      items: [],
    };
  }

  if (people.length === 0) return [];

  for (const item of items) {
    const assignees =
      item.assignedTo.length > 0
        ? item.assignedTo.filter((id) => totals[id])
        : people.map((p) => p.id);
    if (assignees.length === 0) continue;
    const share = item.price / assignees.length;
    for (const personId of assignees) {
      totals[personId].subtotal += share;
      totals[personId].items.push({ item, share });
    }
  }

  const grandSubtotal = Object.values(totals).reduce((s, t) => s + t.subtotal, 0);

  for (const personTotal of Object.values(totals)) {
    const ratio = grandSubtotal > 0 ? personTotal.subtotal / grandSubtotal : 1 / people.length;
    personTotal.taxShare = tax * ratio;
    personTotal.tipShare = tip * ratio;
    personTotal.total = personTotal.subtotal + personTotal.taxShare + personTotal.tipShare;
  }

  return people.map((p) => totals[p.id]);
}

export function formatCurrency(value: number): string {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
