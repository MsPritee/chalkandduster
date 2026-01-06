import React, { useState } from 'react';
import { Settings, Palette, Ruler, Type, AlertCircle, RotateCcw, Download, Upload, Check } from 'lucide-react';
import { useTheme } from '../../../hooks/useTheme';
import { ThemeColors } from '../../../types/theme';

interface ThemeCustomizerProps {
  className?: string;
}

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ className = '' }) => {
  const { theme, updateCustomTheme, getColor, resetCustomTheme, customTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'colors' | 'spacing' | 'typography'>('colors');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  const colorCategories = {
    primary: { label: 'Primary', description: 'Main brand color' },
    secondary: { label: 'Secondary', description: 'Supporting color' },
    accent: { label: 'Accent', description: 'Highlight color' },
    background: { label: 'Background', description: 'Page background' },
    surface: { label: 'Surface', description: 'Card/panel backgrounds' },
    text: { label: 'Text', description: 'Main text color' },
    textSecondary: { label: 'Text Secondary', description: 'Subtle text' },
    border: { label: 'Border', description: 'Dividers and borders' },
    error: { label: 'Error', description: 'Error states' },
    warning: { label: 'Warning', description: 'Warning states' },
    success: { label: 'Success', description: 'Success states' },
    info: { label: 'Info', description: 'Information states' }
  };

  const handleColorChange = (colorName: keyof ThemeColors, value: string) => {
    if (updateCustomTheme) {
      // Get current colors to merge with the updated one
      const currentColors = customTheme?.colors || {
        light: {} as Partial<ThemeColors>,
        dark: {} as Partial<ThemeColors>
      };
      
      updateCustomTheme({
        colors: {
          light: {
            ...currentColors.light,
            ...(theme === 'light' && { [colorName]: value })
          } as ThemeColors,
          dark: {
            ...currentColors.dark,
            ...(theme === 'dark' && { [colorName]: value })
          } as ThemeColors
        }
      });
      
      setHasUnsavedChanges(true);
    }
  };

  const exportTheme = () => {
    const themeData = {
      theme,
      colors: Object.keys(colorCategories).reduce((acc, name) => {
        acc[name] = getColor(name as keyof ThemeColors);
        return acc;
      }, {} as Record<string, string>)
    };
    
    const blob = new Blob([JSON.stringify(themeData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theme-${theme}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const importTheme = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const themeData = JSON.parse(e.target?.result as string);
        if (themeData.colors && updateCustomTheme) {
          updateCustomTheme({
            colors: {
              light: themeData.colors,
              dark: themeData.colors
            }
          });
          setHasUnsavedChanges(true);
        }
      } catch (error) {
        console.error('Invalid theme file:', error);
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    resetCustomTheme();
    setHasUnsavedChanges(false);
  };

  const tabs = [
    { 
      id: 'colors' as const, 
      label: 'Colors', 
      icon: Palette,
      count: Object.keys(colorCategories).length,
      description: 'Customize color palette'
    },
    { 
      id: 'spacing' as const, 
      label: 'Spacing', 
      icon: Ruler,
      count: 0,
      description: 'Adjust spacing scale'
    },
    { 
      id: 'typography' as const, 
      label: 'Typography', 
      icon: Type,
      count: 0,
      description: 'Font settings'
    }
  ];

  return (
    <div className={`bg-surface border border-border rounded-lg ${className}`}>
      {/* Header with Actions */}
      <div className="flex items-center justify-between gap-2 p-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 rounded-lg">
            <Settings size={16} className="text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text">
              <span className="hidden sm:inline">Theme Customizer</span>
              <span className="sm:hidden">Customizer</span>
            </h3>
            <p className="text-xs text-text-secondary hidden sm:block">Fine-tune your theme colors</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <div className="flex items-center gap-1 px-2 py-1 bg-warning/10 text-warning rounded text-xs">
              <AlertCircle size={10} />
              <span className="hidden sm:inline">Changed</span>
            </div>
          )}
          
          <button
            onClick={handleReset}
            className="flex items-center gap-1 p-2 text-xs border border-border rounded hover:bg-surface text-text-secondary hover:text-text transition-colors"
            title="Reset to defaults"
          >
            <RotateCcw size={12} />
            {/* <span className="hidden sm:inline">Reset</span> */}
          </button>
          
          <button
            onClick={exportTheme}
            className="flex items-center gap-1 p-2 text-xs bg-primary text-white rounded hover:bg-primary/90 transition-colors"
            title="Export theme"
          >
            <Download size={12} />
            {/* <span className="hidden sm:inline">Export</span> */}
          </button>
          
          <label className="flex items-center gap-1 p-2 text-xs border border-border rounded hover:bg-surface text-text-secondary hover:text-text cursor-pointer transition-colors" title="Import theme">
            <Upload size={12} />
            {/* <span className="hidden sm:inline">Import</span> */}
            <input
              type="file"
              accept=".json"
              onChange={importTheme}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Success Message */}
      {showSaveSuccess && (
        <div className="mx-4 mt-2 p-2 bg-success/10 text-success rounded-lg flex items-center gap-2 text-sm">
          <Check size={16} />
          Theme exported successfully!
        </div>
      )}

      {/* Enhanced Tabs */}
      <div className="flex border-b border-border">
        {tabs.map(({ id, label, icon: Icon, count, description }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`
              flex-1 flex flex-col items-center gap-2 px-4 py-3 text-sm font-medium transition-colors
              border-b-2 -mb-px relative
              ${activeTab === id
                ? 'border-primary text-primary bg-primary/5'
                : 'border-transparent text-text-secondary hover:text-text hover:bg-surface/50'
              }
            `}
          >
            <div className="flex items-center gap-2">
              <Icon size={16} className="hidden sm:block" />
              <span>{label}</span>
              {count > 0 && (
                <span className="px-1.5 py-0.5 text-xs bg-border rounded-full">
                  {count}
                </span>
              )}
            </div>
            <div className="text-xs opacity-75 hidden sm:block">{description}</div>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-3">
        {activeTab === 'colors' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h4 className="text-sm font-medium text-text">Color Palette</h4>
                <p className="text-xs text-text-secondary">
                  Customize colors for {theme} mode
                </p>
              </div>
              <div className="px-2 py-1 bg-surface border border-border rounded-lg text-xs text-text capitalize">
                {theme} mode
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.entries(colorCategories).map(([name, config]) => (
                <div key={name} className="flex items-center justify-between p-2 bg-background border border-border rounded-lg">
                  <div className="flex-1 min-w-0">
                    <label className="text-xs font-medium text-text truncate">{config.label}</label>
                    <p className="text-xs text-text-secondary truncate">{config.description}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <input
                      type="color"
                      value={getColor(name as keyof ThemeColors)}
                      onChange={(e) => handleColorChange(name as keyof ThemeColors, e.target.value)}
                      className="w-8 h-8 rounded-lg border-2 border-border cursor-pointer hover:border-primary transition-colors"
                    />
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-mono text-text-secondary max-w-[60px] truncate">
                        {getColor(name as keyof ThemeColors)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'spacing' && (
          <div className="space-y-4">
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-surface border border-border rounded-full mb-3">
                <Settings size={20} className="text-text-secondary" />
              </div>
              <h4 className="text-sm font-medium text-text mb-2">Spacing Customization</h4>
              <p className="text-xs text-text-secondary mb-3">
                This feature is coming soon! You'll be able to customize spacing scales for margins, padding, and gaps.
              </p>
              <div className="inline-flex items-center gap-2 px-2 py-1.5 bg-primary/10 text-primary rounded-lg text-xs">
                <AlertCircle size={12} />
                In Development
              </div>
            </div>
          </div>
        )}

        {activeTab === 'typography' && (
          <div className="space-y-4">
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-surface border border-border rounded-full mb-3">
                <Settings size={20} className="text-text-secondary" />
              </div>
              <h4 className="text-sm font-medium text-text mb-2">Typography Customization</h4>
              <p className="text-xs text-text-secondary mb-3">
                This feature is coming soon! You'll be able to customize font families, sizes, weights, and line heights.
              </p>
              <div className="inline-flex items-center gap-2 px-2 py-1.5 bg-primary/10 text-primary rounded-lg text-xs">
                <AlertCircle size={12} />
                In Development
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
