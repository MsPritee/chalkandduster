import React, { useState } from 'react';
import { Palette, Check, Sparkles, Zap } from 'lucide-react';
import { useTheme } from '../../../hooks/useTheme';
import { THEME_PRESETS } from '../../../constants/theme';
import { ThemeColors } from '../../../types/theme';

interface ThemeSelectorProps {
  className?: string;
  showLabels?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  className = '',
  showLabels = true,
  size = 'md'
}) => {
  const { theme, updateCustomTheme, getColor } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  const presetSizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const applyPreset = (presetName: keyof typeof THEME_PRESETS) => {
    setSelectedTheme(presetName);
    const preset = THEME_PRESETS[presetName];
    
    // Create complete ThemeColors object by merging with defaults
    const createFullColorSet = (presetColors: typeof preset): ThemeColors => ({
      primary: presetColors.primary,
      secondary: presetColors.secondary,
      accent: presetColors.accent,
      background: '#ffffff', // Default light background
      surface: '#f9fafb',
      text: '#111827',
      textSecondary: '#6b7280',
      border: '#e5e7eb',
      error: '#ef4444',
      warning: '#f59e0b',
      success: '#10b981',
      info: '#06b6d4'
    });

    if (updateCustomTheme) {
      updateCustomTheme({
        colors: {
          light: createFullColorSet(preset),
          dark: {
            ...createFullColorSet(preset),
            background: '#111827', // Dark background
            surface: '#1f2937',
            text: '#f9fafb',
            textSecondary: '#d1d5db',
            border: '#374151'
          }
        }
      });
    }

    // Clear selection after animation
    setTimeout(() => setSelectedTheme(null), 1000);
  };

  const presetThemes = [
    { 
      name: 'blue', 
      colors: { primary: '#3b82f6', accent: '#8b5cf6' },
      label: 'Ocean Blue',
      description: 'Professional and trustworthy',
      icon: Zap
    },
    { 
      name: 'green', 
      colors: { primary: '#10b981', accent: '#f59e0b' },
      label: 'Forest Green',
      description: 'Fresh and growth-oriented',
      icon: Sparkles
    },
    { 
      name: 'purple', 
      colors: { primary: '#8b5cf6', accent: '#ec4899' },
      label: 'Royal Purple',
      description: 'Creative and sophisticated',
      icon: Sparkles
    },
    { 
      name: 'red', 
      colors: { primary: '#ef4444', accent: '#f59e0b' },
      label: 'Sunset Red',
      description: 'Bold and attention-grabbing',
      icon: Zap
    },
    { 
      name: 'orange', 
      colors: { primary: '#f97316', accent: '#06b6d4' },
      label: 'Tangerine Orange',
      description: 'Energetic and friendly',
      icon: Sparkles
    }
  ];

  const isCurrentlyActive = (colors: { primary: string; accent: string }) => {
    return getColor('primary') === colors.primary;
  };

  return (
    <div className={`bg-surface border border-border rounded-lg ${sizeClasses[size]} ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Palette size={20} className="text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-text">Theme Presets</h3>
          <p className="text-xs text-text-secondary">Choose a professionally designed theme</p>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        {presetThemes.map(({ name, colors, label, description, icon: Icon }) => {
          const isActive = isCurrentlyActive(colors);
          const isApplying = selectedTheme === name;
          
          return (
            <button
              key={name}
              onClick={() => applyPreset(name as keyof typeof THEME_PRESETS)}
              className={`
                relative p-3 rounded-lg border-2 transition-all duration-200
                ${isActive 
                  ? 'border-primary bg-primary/5 shadow-lg scale-105' 
                  : 'border-border bg-surface hover:border-primary/50 hover:shadow-md hover:scale-102'
                }
                ${isApplying ? 'animate-pulse' : ''}
              `}
            >
              {/* Theme Preview */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <div 
                    className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl border-2 border-white shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.accent} 100%)`
                    }}
                  />
                  {isActive && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 sm:w-3 sm:h-3 bg-primary rounded-full flex items-center justify-center border-2 border-white">
                      <Check size={8} className="text-white" />
                    </div>
                  )}
                </div>
                
                {/* Compact Info */}
                <div className="text-center">
                  <div className="text-xs font-medium text-text truncate max-w-[60px] sm:max-w-[50px]">
                    {label}
                  </div>
                  <div className="text-xs text-text-secondary capitalize">{name}</div>
                </div>
              </div>

              {/* Applying indicator */}
              {isApplying && (
                <div className="absolute inset-0 bg-primary/10 rounded-lg flex items-center justify-center">
                  <div className="text-primary font-medium text-xs">Applying...</div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Current Mode Indicator */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${theme === 'dark' ? 'bg-primary' : 'bg-accent'}`} />
            <span className="text-sm text-text-secondary">Current Mode</span>
          </div>
          <span className="text-sm font-medium text-text capitalize">
            {theme} Mode
          </span>
        </div>
      </div>
    </div>
  );
};
