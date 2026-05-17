export type Item = {
  id: string;
  name: string;
  price: number;
  /**
   * Person ids who share this item. An empty array means "unassigned"
   * (it will be split evenly across everyone in the receipt totals).
   */
  assignedTo: string[];
};

export type Person = {
  id: string;
  name: string;
  color: string;
};

export type Receipt = {
  items: Item[];
  people: Person[];
  tax: number;
  tip: number;
  imageDataUrl: string | null;
};

export type PersonTotal = {
  person: Person;
  subtotal: number;
  taxShare: number;
  tipShare: number;
  total: number;
  items: { item: Item; share: number }[];
};
