import React from 'react';
import Card from './Card';
import Button from './global/ui/Button';
import { Edit, Trash2, LucideIcon } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render: (item: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  actions?: {
    label?: string;
    onEdit?: (item: T) => void;
    onDelete?: (item: T) => void;
    customActions?: Array<{
      label: string;
      icon?: LucideIcon;
      onClick: (item: T) => void;
      variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
    }>;
  };
  emptyState?: {
    icon: LucideIcon;
    title: string;
    description: string;
  };
  getItemKey: (item: T) => string;
  className?: string;
}

function DataTable<T>({
  data,
  columns,
  actions,
  emptyState,
  getItemKey,
  className = '',
}: DataTableProps<T>) {
  if (data.length === 0 && emptyState) {
    const EmptyIcon = emptyState.icon;
    return (
      <div className="text-center py-12 sm:py-16 bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-200 px-4">
        <div className="animate-pulse">
          <EmptyIcon className="h-16 w-16 sm:h-20 sm:w-20 text-gray-400 mx-auto mb-4 sm:mb-6" />
        </div>
        <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2 sm:mb-3">
          {emptyState.title}
        </h3>
        <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400 px-2 max-w-md mx-auto">
          {emptyState.description}
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Mobile Card View */}
      <div className="lg:hidden space-y-4">
        {data.map((item) => (
          <Card
            key={getItemKey(item)}
            variant="gradient"
            padding="md"
            hover
            className="bg-white border-gray-200"
          >
            <div className="space-y-3">
              {columns.map((column) => (
                <div key={column.key} className={column.className}>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    {column.header}
                  </div>
                  <div className="text-sm text-gray-900">{column.render(item)}</div>
                </div>
              ))}
              {actions && (
                <div className="flex gap-2 pt-3 border-t border-gray-200">
                  {actions.onEdit && (
                    <Button
                      onClick={() => actions.onEdit!(item)}
                      variant="primary"
                      size="sm"
                      icon={Edit}
                      iconPosition="left"
                      className="flex-1 bg-blue-500 hover:bg-blue-600"
                    >
                      Edit
                    </Button>
                  )}
                  {actions.onDelete && (
                    <Button
                      onClick={() => actions.onDelete!(item)}
                      variant="destructive"
                      size="sm"
                      icon={Trash2}
                      iconPosition="left"
                      className="flex-1"
                    >
                      Delete
                    </Button>
                  )}
                  {actions.customActions?.map((action, idx) => {
                    const ActionIcon = action.icon;
                    return (
                      <Button
                        key={idx}
                        onClick={() => action.onClick(item)}
                        variant={action.variant || 'secondary'}
                        size="sm"
                        icon={ActionIcon}
                        iconPosition="left"
                        className="flex-1"
                      >
                        {action.label}
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block">
        <div className="overflow-hidden shadow-lg ring-1 ring-black ring-opacity-5 rounded-2xl bg-white">
          <div className="overflow-x-auto max-h-[calc(100vh-300px)] overflow-y-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-indigo-500 to-purple-500 sticky top-0 z-10">
                <tr>
                    {columns.map((column) => (
                      <th
                        key={column.key}
                        scope="col"
                        className={`px-4 py-2.5 text-left text-xs font-semibold text-white uppercase tracking-wider ${column.headerClassName || ''}`}
                      >
                        {column.header}
                      </th>
                    ))}
                  {actions && (
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-semibold text-white uppercase tracking-wider"
                    >
                      {actions.label || 'Actions'}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((item, idx) => (
                  <tr
                    key={getItemKey(item)}
                    className={`hover:bg-indigo-50/50 transition-colors ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`px-4 py-2.5 text-sm text-gray-900 ${column.className || ''}`}
                      >
                        {column.render(item)}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-4 py-2.5 text-sm font-medium text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {actions.onEdit && (
                            <Button
                              onClick={() => actions.onEdit!(item)}
                              variant="primary"
                              size="sm"
                              icon={Edit}
                              iconPosition="left"
                              className="bg-blue-500 hover:bg-blue-600"
                            >
                              Edit
                            </Button>
                          )}
                          {actions.onDelete && (
                            <Button
                              onClick={() => actions.onDelete!(item)}
                              variant="destructive"
                              size="sm"
                              icon={Trash2}
                              iconPosition="left"
                            >
                              Delete
                            </Button>
                          )}
                          {actions.customActions?.map((action, idx) => {
                            const ActionIcon = action.icon;
                            return (
                              <Button
                                key={idx}
                                onClick={() => action.onClick(item)}
                                variant={action.variant || 'secondary'}
                                size="sm"
                                icon={ActionIcon}
                                iconPosition="left"
                              >
                                {action.label}
                              </Button>
                            );
                          })}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DataTable;

