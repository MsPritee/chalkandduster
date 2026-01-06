import React from 'react';
import { Eye, Palette } from 'lucide-react';
import { useTheme } from '../../../hooks/useTheme';

interface ThemePreviewProps {
  className?: string;
  showCode?: boolean;
  compact?: boolean;
}

export const ThemePreview: React.FC<ThemePreviewProps> = ({
  className = '',
  showCode = false,
  compact = false
}) => {
  const { theme, getColor, isDark } = useTheme();

  const sampleColors = [
    { name: 'Primary', value: 'primary' },
    { name: 'Secondary', value: 'secondary' },
    { name: 'Accent', value: 'accent' },
    { name: 'Success', value: 'success' },
    { name: 'Warning', value: 'warning' },
    { name: 'Error', value: 'error' },
    { name: 'Info', value: 'info' }
  ];

  const containerClass = compact 
    ? 'bg-surface border border-border rounded-lg p-theme-sm'
    : 'bg-surface border border-border rounded-lg p-theme-md';

  return (
    <div className={`${containerClass} ${className}`}>
      {/* <div className="flex items-center gap-2 mb-theme-md">
        <Eye size={compact ? 16 : 20} className="text-primary" />
        <h3 className={`font-semibold text-text ${compact ? 'text-sm' : 'text-lg'}`}>
          Theme Preview
        </h3>
      </div> */}

      {/* Color Swatches */}
      <div className="space-y-theme-sm">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-text">Colors</span>
          <span className="text-xs text-text-secondary capitalize">{theme} mode</span>
        </div>
        
        <div className={`grid ${compact ? 'grid-cols-4' : 'grid-cols-7'} gap-theme-sm`}>
          {sampleColors.map((color) => (
            <div key={color.value} className="text-center">
              <div
                className={`w-full ${compact ? 'h-8' : 'h-12'} rounded-md border border-border mb-1`}
                style={{ backgroundColor: getColor(color.value as any) }}
              />
              <span className={`text-xs text-text-secondary ${compact ? 'hidden' : 'block'}`}>
                {color.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Typography Preview */}
      <div className="mt-theme-md space-y-theme-sm">
        <span className="text-sm font-medium text-text">Typography</span>
        <div className="space-y-1">
          <div className="text-lg font-bold text-text">Heading Text</div>
          <div className="text-sm text-text-secondary">Secondary text</div>
          <div className="text-xs text-text-secondary">Caption text</div>
        </div>
      </div>

      {/* Component Preview */}
      <div className="mt-theme-md space-y-theme-sm">
        <span className="text-sm font-medium text-text">Components</span>
        <div className="flex gap-theme-sm">
          <button className="px-3 py-1 bg-primary text-white rounded-md text-sm">
            Primary
          </button>
          <button className="px-3 py-1 bg-surface border border-border text-text rounded-md text-sm">
            Secondary
          </button>
          <button className="px-3 py-1 bg-accent text-white rounded-md text-sm">
            Accent
          </button>
        </div>
      </div>

      {/* Background Preview */}
      <div className="mt-theme-md space-y-theme-sm">
        <span className="text-sm font-medium text-text">Surfaces</span>
        <div className="grid grid-cols-2 gap-theme-sm">
          <div className="p-2 bg-background border border-border rounded text-center">
            <span className="text-xs text-text">Background</span>
          </div>
          <div className="p-2 bg-surface border border-border rounded text-center">
            <span className="text-xs text-text">Surface</span>
          </div>
        </div>
      </div>

      {/* Code Preview (optional) */}
      {showCode && (
        <div className="mt-theme-md">
          <div className="flex items-center gap-2 mb-theme-sm">
            <Palette size={16} className="text-primary" />
            <span className="text-sm font-medium text-text">CSS Variables</span>
          </div>
          <div className="bg-background border border-border rounded p-2 text-xs font-mono text-text-secondary">
            <div>--color-primary: {getColor('primary')}</div>
            <div>--color-background: {getColor('background')}</div>
            <div>--color-text: {getColor('text')}</div>
          </div>
        </div>
      )}
    </div>
  );
};
