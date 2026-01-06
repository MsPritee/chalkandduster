import React, { useState } from 'react';
import { Settings, Palette, Eye, Sparkles, ChevronRight } from 'lucide-react';
import { ThemeSelector } from '../components/global/theme/ThemeSelector';
import { ThemePreview } from '../components/global/theme/ThemePreview';
import { ThemeCustomizer } from '../components/global/theme/ThemeCustomizer';
import ThemeToggle from '../components/global/theme/ThemeToggle';
import { useTheme } from '../hooks/useTheme';

const ThemeSettings: React.FC = () => {
  const { theme, isDark } = useTheme();
  const [activeSection, setActiveSection] = useState<'quick' | 'preview' | 'advanced'>('quick');

  const sections = [
    {
      id: 'quick' as const,
      title: 'Quick Setup',
      description: 'Choose from preset themes and toggle dark mode',
      icon: Palette,
      color: 'text-blue-500'
    },
    {
      id: 'preview' as const,
      title: 'Live Preview',
      description: 'See how your theme looks in real components',
      icon: Eye,
      color: 'text-green-500'
    },
    {
      id: 'advanced' as const,
      title: 'Advanced Customization',
      description: 'Fine-tune colors, spacing, and typography',
      icon: Sparkles,
      color: 'text-purple-500'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container-custom mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Settings size={32} className="text-primary" />
            <h1 className="text-3xl font-bold text-text">Theme Settings</h1>
          </div>
          <p className="text-text-secondary mb-6">
            Personalize your experience with beautiful themes and customizations
          </p>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {sections.map(({ id, title, description, icon: Icon, color }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg border transition-all
                  ${activeSection === id 
                    ? 'border-primary bg-primary/5 text-primary' 
                    : 'border-border bg-surface text-text hover:border-primary/50'
                  }
                `}
              >
                <Icon size={20} className={activeSection === id ? 'text-primary' : color} />
                <div className="text-left">
                  <div className="font-medium">{title}</div>
                  <div className="text-xs opacity-75">{description}</div>
                </div>
                <ChevronRight size={16} className={`ml-2 transition-transform ${activeSection === id ? 'rotate-90' : ''}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Current Status Bar */}
        <div className="mb-6 p-4 bg-surface border border-border rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <div className="text-sm text-text-secondary">Current Theme</div>
                <div className="text-lg font-semibold text-text capitalize">{theme}</div>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div>
                <div className="text-sm text-text-secondary">Mode</div>
                <div className="text-lg font-semibold text-text">{isDark ? 'Dark' : 'Light'}</div>
              </div>
            </div>
            <ThemeToggle size="md" showLabel />
          </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-8">
          {activeSection === 'quick' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Palette size={24} className="text-blue-500" />
                <h2 className="text-2xl font-bold text-text">Quick Theme Setup</h2>
              </div>
              <ThemeSelector />
            </div>
          )}

          {activeSection === 'preview' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Eye size={24} className="text-green-500" />
                <h2 className="text-2xl font-bold text-text">Live Theme Preview</h2>
              </div>
              <ThemePreview showCode />
            </div>
          )}

          {activeSection === 'advanced' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={24} className="text-purple-500" />
                <h2 className="text-2xl font-bold text-text">Advanced Customization</h2>
              </div>
              <ThemeCustomizer />
            </div>
          )}
        </div>

        {/* Quick Tips */}
        <div className="mt-12 p-6 bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Sparkles size={20} className="text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-text mb-2">Pro Tips</h3>
              <ul className="space-y-1 text-sm text-text-secondary">
                <li>• Start with a preset theme for the best base colors</li>
                <li>• Test your theme in both light and dark modes</li>
                <li>• Use high contrast colors for better accessibility</li>
                <li>• Export your custom theme to share or backup</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSettings;
