// Recent results, kept in the browser only.

export interface HistoryItem {
  id: string;
  toolId: string;
  toolName: string;
  kind: "image" | "video";
  url: string;
  mock?: boolean;
  createdAt: number;
}

const KEY = "morphe-studio-history-v1";
const MAX = 24;

export function readHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function addHistory(item: HistoryItem): HistoryItem[] {
  let items = [item, ...readHistory()].slice(0, MAX);
  // Large data URLs can overflow storage: drop the oldest until it fits.
  while (items.length) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
      return items;
    } catch {
      items = items.slice(0, -1);
    }
  }
  return [];
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
