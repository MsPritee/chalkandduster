import React, { useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface Shortcut {
  key: string;
  description: string;
  category: string;
}

const KeyboardShortcutsHelp: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { getColor } = useTheme();

  const shortcuts: Shortcut[] = [
    { key: 'Alt + H', description: 'Navigate to Home', category: 'Navigation' },
    { key: 'Alt + A', description: 'Navigate to About', category: 'Navigation' },
    { key: 'Alt + N', description: 'Navigate to Notes', category: 'Navigation' },
    { key: 'Alt + Q', description: 'Navigate to Quiz', category: 'Navigation' },
    { key: 'Alt + C', description: 'Navigate to Contact', category: 'Navigation' },
    { key: 'Alt + ?', description: 'Show keyboard shortcuts', category: 'Help' },
    { key: 'Escape', description: 'Close modal or menu', category: 'General' },
    { key: 'Tab', description: 'Navigate through elements', category: 'General' },
    { key: 'Shift + Tab', description: 'Navigate backwards', category: 'General' },
    { key: 'Enter / Space', description: 'Activate buttons and links', category: 'General' },
  ];

  const categories = Array.from(new Set(shortcuts.map(s => s.category)));

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 w-12 h-12 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 flex items-center justify-center z-40 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900 hidden sm:flex"
        style={{
          background: `linear-gradient(135deg, ${getColor('primary')} 0%, ${getColor('accent')} 100%)`,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = `linear-gradient(135deg, ${getColor('accent')} 0%, ${getColor('primary')} 100%)`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = `linear-gradient(135deg, ${getColor('primary')} 0%, ${getColor('accent')} 100%)`;
        }}
        aria-label="Show keyboard shortcuts (Alt+?)"
      >
        <Keyboard className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div 
        className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden border border-gray-200 dark:border-gray-700"
        style={{
          borderColor: getColor('border'),
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
      >
        {/* Header */}
        <div 
          className="bg-gradient-to-r text-white p-6 flex items-center justify-between"
          style={{
            background: `linear-gradient(135deg, ${getColor('primary')} 0%, ${getColor('accent')} 100%)`,
          }}
        >
          <h2 id="shortcuts-title" className="text-2xl font-bold flex items-center gap-3">
            <Keyboard className="h-6 w-6" />
            Keyboard Shortcuts
          </h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-500"
            aria-label="Close keyboard shortcuts"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(80vh-120px)] p-6">
          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-300">
              Use these keyboard shortcuts to navigate the application more efficiently.
            </p>
          </div>

          {categories.map(category => (
            <div key={category} className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                {category}
              </h3>
              <div className="space-y-2">
                {shortcuts
                  .filter(shortcut => shortcut.category === category)
                  .map((shortcut, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <span className="text-gray-700 dark:text-gray-300">
                        {shortcut.description}
                      </span>
                      <kbd className="px-3 py-1 text-sm font-mono bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100">
                        {shortcut.key}
                      </kbd>
                    </div>
                  ))}
              </div>
            </div>
          ))}

          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Tip:</strong> Press <kbd className="px-2 py-1 text-xs font-mono bg-white dark:bg-gray-700 border border-blue-300 dark:border-blue-600 rounded">Alt</kbd> + 
              <kbd className="px-2 py-1 text-xs font-mono bg-white dark:bg-gray-700 border border-blue-300 dark:border-blue-600 rounded ml-1">?</kbd> 
              {' '}to quickly show this help panel.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyboardShortcutsHelp;
