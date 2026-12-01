import { TableMergeRegion } from '../types/report';

export type CellMergeStatus =
  | { type: 'normal' }
  | { type: 'anchor'; merge: TableMergeRegion }
  | { type: 'covered'; merge: TableMergeRegion };

/**
 * Checks whether grid cell (row, col) is normal, the top-left anchor of a merge,
 * or covered by another cell's merge.
 * Convention: row 0 = header row, row 1..N = data rows (1-based).
 */
export function getMergeAt(
  merges: TableMergeRegion[] | undefined,
  row: number,
  col: number
): CellMergeStatus {
  if (!merges || merges.length === 0) return { type: 'normal' };
  for (const m of merges) {
    if (
      row >= m.row &&
      row < m.row + m.rowSpan &&
      col >= m.col &&
      col < m.col + m.colSpan
    ) {
      if (row === m.row && col === m.col) {
        return { type: 'anchor', merge: m };
      }
      return { type: 'covered', merge: m };
    }
  }
  return { type: 'normal' };
}

function overlaps(a: TableMergeRegion, b: TableMergeRegion): boolean {
  const aRowEnd = a.row + a.rowSpan - 1;
  const bRowEnd = b.row + b.rowSpan - 1;
  const aColEnd = a.col + a.colSpan - 1;
  const bColEnd = b.col + b.colSpan - 1;
  return !(aRowEnd < b.row || bRowEnd < a.row || aColEnd < b.col || bColEnd < a.col);
}

/**
 * Adds or updates a merge region, clamping to table bounds (totalGridRows includes header row 0)
 * and removing any overlapping prior merges.
 */
export function addMergeRegion(
  merges: TableMergeRegion[] | undefined,
  candidate: Omit<TableMergeRegion, 'id'> & { id?: string },
  totalGridRows: number,
  totalCols: number
): TableMergeRegion[] {
  const existing = merges ?? [];
  const row = Math.max(0, Math.min(totalGridRows - 1, Math.round(candidate.row)));
  const col = Math.max(0, Math.min(totalCols - 1, Math.round(candidate.col)));
  // Do not merge across header row (0) and data rows (1..N)
  const maxRowSpan = row === 0 ? 1 : Math.max(1, totalGridRows - row);
  const rowSpan = Math.max(1, Math.min(maxRowSpan, Math.round(candidate.rowSpan)));
  const colSpan = Math.max(1, Math.min(Math.max(1, totalCols - col), Math.round(candidate.colSpan)));

  if (rowSpan <= 1 && colSpan <= 1) {
    return existing;
  }

  const nextMerge: TableMergeRegion = {
    id:
      candidate.id ??
      `mrg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    row,
    col,
    rowSpan,
    colSpan,
  };

  return [...existing.filter((m) => !overlaps(m, nextMerge)), nextMerge];
}

export function removeMergeAt(
  merges: TableMergeRegion[] | undefined,
  row: number,
  col: number
): TableMergeRegion[] {
  if (!merges || merges.length === 0) return [];
  return merges.filter(
    (m) => !(row >= m.row && row < m.row + m.rowSpan && col >= m.col && col < m.col + m.colSpan)
  );
}

export function clampMerges(
  merges: TableMergeRegion[] | undefined,
  totalGridRows: number,
  totalCols: number
): TableMergeRegion[] {
  if (!merges || merges.length === 0) return [];
  const result: TableMergeRegion[] = [];
  for (const m of merges) {
    if (m.row >= totalGridRows || m.col >= totalCols) continue;
    const maxRowSpan = m.row === 0 ? 1 : totalGridRows - m.row;
    const rowSpan = Math.min(m.rowSpan, maxRowSpan);
    const colSpan = Math.min(m.colSpan, totalCols - m.col);
    if (rowSpan > 1 || colSpan > 1) {
      result.push({ ...m, rowSpan, colSpan });
    }
  }
  return result;
}
