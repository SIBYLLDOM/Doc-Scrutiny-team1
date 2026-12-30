import type { ReactNode } from 'react';

export interface ColumnDef<T> {
  header: string;
  accessor: (row: T) => ReactNode;
  className?: string;
  /** data-tour marker on the header cell (the guided demo points at columns) */
  dataTour?: string;
}

interface TableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  // Full cell borders (grid lines) — off by default so existing tables keep their look.
  bordered?: boolean;
}

export function Table<T>({ columns, data, keyExtractor, emptyMessage = 'No data found', onRowClick, bordered = false }: TableProps<T>) {
  const grid = bordered ? 'border border-gray-300 [&_th]:border [&_th]:border-gray-300 [&_td]:border [&_td]:border-gray-300' : '';
  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className={`w-full min-w-[640px] ${grid}`.trim()}>
          <thead>
            <tr>
              {columns.map((col, i) => (
                <th key={i} data-tour={col.dataTour} className={`th ${col.className ?? ''}`.trim()}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={bordered ? '' : 'divide-y divide-gray-50'}>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="td text-center text-gray-400 py-10">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={keyExtractor(row)}
                  className={`hover:bg-gray-50/50 ${onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((col, i) => (
                    <td key={i} className={`td ${col.className ?? ''}`.trim()}>
                      {col.accessor(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
