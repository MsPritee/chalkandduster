import React, { useState, useEffect } from 'react';
import { X, Settings, Palette, Eye, Sparkles, ChevronDown, ChevronUp, Sun, Moon } from 'lucide-react';
import { ThemeSelector } from './ThemeSelector';
import { ThemePreview } from './ThemePreview';
import { ThemeCustomizer } from './ThemeCustomizer';
import ThemeToggle from './ThemeToggle';
import { useTheme } from '../../../hooks/useTheme';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({ isOpen, onClose }) => {
  const { theme, isDark, updateCustomTheme } = useTheme();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Quick theme presets for compact switch
  const quickThemes = [
    { name: 'blue', primary: '#3b82f6', accent: '#8b5cf6' },
    { name: 'green', primary: '#10b981', accent: '#f59e0b' },
    { name: 'purple', primary: '#8b5cf6', accent: '#ec4899' },
    { name: 'red', primary: '#ef4444', accent: '#f59e0b' },
    { name: 'orange', primary: '#f97316', accent: '#06b6d4' }
  ];

  const applyQuickTheme = (themeName: string) => {
    const themeColors = quickThemes.find(t => t.name === themeName);
    if (themeColors && updateCustomTheme) {
      updateCustomTheme({
        colors: {
          light: {
            primary: themeColors.primary,
            secondary: themeColors.primary,
            accent: themeColors.accent,
            background: '#ffffff',
            surface: '#f9fafb',
            text: '#111827',
            textSecondary: '#6b7280',
            border: '#e5e7eb',
            error: '#ef4444',
            warning: '#f59e0b',
            success: '#10b981',
            info: '#06b6d4'
          },
          dark: {
            primary: themeColors.primary,
            secondary: themeColors.primary,
            accent: themeColors.accent,
            background: '#111827',
            surface: '#1f2937',
            text: '#f9fafb',
            textSecondary: '#d1d5db',
            border: '#374151',
            error: '#ef4444',
            warning: '#f59e0b',
            success: '#10b981',
            info: '#06b6d4'
          }
        }
      });
    }
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset'; // Restore scrolling
    };
  }, [isOpen, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div 
        className={`w-full max-w-md sm:max-w-lg bg-background border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col ${
          showAdvanced ? 'max-h-[90vh]' : 'max-h-[80vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Settings size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text">Theme Settings</h2>
              <p className="text-xs text-text-secondary">
                {showAdvanced ? 'Full customization' : 'Quick settings'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface border border-border text-text-secondary hover:text-text transition-colors"
            title="Close theme settings"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Display Mode on first line */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isDark ? <Moon size={16} className="text-purple-500" /> : <Sun size={16} className="text-yellow-500" />}
                <h3 className="text-sm font-semibold text-text">Current Mode</h3>
              </div>
              <ThemeToggle size="sm" />
            </div>

            {/* Quick Theme on second line */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette size={16} className="text-blue-500" />
                <h3 className="text-sm font-semibold text-text">Quick Theme</h3>
              </div>
              <div className="flex gap-2">
                {quickThemes.map((themeOption) => (
                  <button
                    key={themeOption.name}
                    onClick={() => applyQuickTheme(themeOption.name)}
                    className="w-8 h-8 rounded-full border-2 border-border hover:border-primary transition-colors"
                    style={{
                      background: `linear-gradient(135deg, ${themeOption.primary} 0%, ${themeOption.accent} 100%)`
                    }}
                    title={`Apply ${themeOption.name} theme`}
                  />
                ))}
              </div>
            </div>

            {/* Current Status */}
            {/* <div className="p-3 bg-surface border border-border rounded-lg">
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-secondary">Current: <span className="font-medium text-text capitalize">{theme}</span></span>
                <span className="text-text-secondary">{isDark ? 'Dark' : 'Light'} mode</span>
              </div>
            </div> */}

            {/* Preview Dropdown */}
            <div className="space-y-3">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="w-full flex items-center justify-between p-3 bg-surface border border-border rounded-lg hover:bg-surface/80 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Eye size={16} className="text-green-500" />
                  <h3 className="text-sm font-semibold text-text">Preview</h3>
                </div>
                {showPreview ? (
                  <ChevronUp size={16} className="text-text-secondary" />
                ) : (
                  <ChevronDown size={16} className="text-text-secondary" />
                )}
              </button>
              
              {showPreview && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                  <ThemePreview compact={true} />
                </div>
              )}
            </div>

            {/* Advanced Toggle */}
            <div className="pt-3 border-t border-border">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full flex items-center justify-between p-3 bg-surface border border-border rounded-lg hover:bg-surface/80 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-purple-500" />
                  <div className="text-left">
                    <div className="text-sm font-medium text-text">Advanced</div>
                    <div className="text-xs text-text-secondary">
                      More options
                    </div>
                  </div>
                </div>
                {showAdvanced ? (
                  <ChevronUp size={16} className="text-text-secondary" />
                ) : (
                  <ChevronDown size={16} className="text-text-secondary" />
                )}
              </button>
            </div>

            {/* Advanced Section */}
            {showAdvanced && (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-3">
                  
                  <ThemeSelector />
                </div>

                <div className="space-y-3">
                  <ThemeCustomizer />
                </div>

                {/* Pro Tips */}
                <div className="p-3 bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="p-1 bg-primary/10 rounded">
                      <Sparkles size={12} className="text-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-text mb-1">Tips</h4>
                      <ul className="space-y-0.5 text-xs text-text-secondary">
                        <li>• Start with preset themes</li>
                        <li>• Test in both modes</li>
                        <li>• Export to backup</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 border-t border-border bg-surface gap-3">
          <div className="text-xs text-text-secondary hidden sm:block">
            ESC to close
          </div>
          <div className="flex justify-center sm:justify-end">
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
