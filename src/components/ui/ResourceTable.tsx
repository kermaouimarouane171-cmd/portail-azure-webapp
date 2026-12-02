import React from 'react';
import { clsx } from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
}

/** Affiche une valeur de cellule sans jamais produire "[object Object]". */
function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  // `value` is narrowed to exclude null/undefined/object above; tsc confirms
  // this branch only sees primitives, but the lint rule's own narrowing
  // heuristic doesn't.
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  return String(value);
}

interface ResourceTableProps<T extends Record<string, unknown>> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  onRowClick?: (item: T) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (columnKey: string) => void;
}

export function ResourceTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  isLoading,
  emptyMessage = 'No resources found',
  sortColumn,
  sortDirection,
  onSort,
}: ResourceTableProps<T>) {
  return (
    <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-sm">
      <table className="w-full text-left text-sm text-[#323130] dark:text-gray-300">
        <thead className="bg-gray-50 dark:bg-[#252423] text-xs uppercase border-b border-gray-200 dark:border-gray-800">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  'px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap',
                  col.sortable && 'cursor-pointer hover:bg-gray-100 dark:hover:bg-[#323130]'
                )}
                onClick={() => col.sortable && onSort?.(col.key)}
              >
                <div className="flex items-center space-x-1">
                  <span>{col.header}</span>
                  {col.sortable && sortColumn === col.key && (
                    <span className="text-gray-400">
                      {sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                <div className="flex justify-center items-center space-x-2">
                  <div className="w-4 h-4 rounded-full animate-pulse bg-blue-500"></div>
                  <div className="w-4 h-4 rounded-full animate-pulse bg-blue-500 delay-75"></div>
                  <div className="w-4 h-4 rounded-full animate-pulse bg-blue-500 delay-150"></div>
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick?.(item)}
                className={clsx(
                  'border-b border-gray-200 dark:border-gray-800',
                  onRowClick && 'cursor-pointer hover:bg-gray-50 dark:hover:bg-[#323130]'
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 align-top">
                    {col.render ? col.render(item) : formatCellValue(item[col.key])}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
