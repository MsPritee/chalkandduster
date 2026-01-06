/**
 * Theme Validation Tests
 */

import { ThemeValidator, createThemeValidationReport } from '../themeValidation';
import { DEFAULT_THEME_CONFIG } from '../../constants/theme';

describe('ThemeValidator', () => {
  describe('isValidHexColor', () => {
    it('should validate correct hex colors', () => {
      expect(ThemeValidator.isValidHexColor('#ffffff')).toBe(true);
      expect(ThemeValidator.isValidHexColor('#000000')).toBe(true);
      expect(ThemeValidator.isValidHexColor('#3b82f6')).toBe(true);
      expect(ThemeValidator.isValidHexColor('#ABC')).toBe(true);
      expect(ThemeValidator.isValidHexColor('#123')).toBe(true);
    });

    it('should reject invalid hex colors', () => {
      expect(ThemeValidator.isValidHexColor('ffffff')).toBe(false);
      expect(ThemeValidator.isValidHexColor('#fffff')).toBe(false);
      expect(ThemeValidator.isValidHexColor('#gggggg')).toBe(false);
      expect(ThemeValidator.isValidHexColor('#12345')).toBe(false);
      expect(ThemeValidator.isValidHexColor('')).toBe(false);
      expect(ThemeValidator.isValidHexColor('#')).toBe(false);
    });
  });

  describe('isValidCSSValue', () => {
    it('should validate correct CSS values', () => {
      expect(ThemeValidator.isValidCSSValue('1rem')).toBe(true);
      expect(ThemeValidator.isValidCSSValue('16px')).toBe(true);
      expect(ThemeValidator.isValidCSSValue('0.5em')).toBe(true);
      expect(ThemeValidator.isValidCSSValue('100%')).toBe(true);
      expect(ThemeValidator.isValidCSSValue('bold')).toBe(true);
    });

    it('should reject invalid CSS values', () => {
      expect(ThemeValidator.isValidCSSValue('')).toBe(false);
      expect(ThemeValidator.isValidCSSValue(null as any)).toBe(false);
      expect(ThemeValidator.isValidCSSValue(undefined as any)).toBe(false);
    });
  });

  describe('validateColors', () => {
    it('should validate correct color configuration', () => {
      const colors = DEFAULT_THEME_CONFIG.colors.light;
      const result = ThemeValidator.validateThemeConfig({ 
        colors: { light: colors, dark: DEFAULT_THEME_CONFIG.colors.dark } 
      });
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect invalid hex colors', () => {
      const invalidColors = {
        ...DEFAULT_THEME_CONFIG.colors.light,
        primary: 'invalid-color'
      };
      
      const result = ThemeValidator.validateThemeConfig({ 
        colors: { light: invalidColors, dark: DEFAULT_THEME_CONFIG.colors.dark } 
      });
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid hex color for primary: invalid-color');
    });

    it('should detect text and background color conflicts', () => {
      const conflictingColors = {
        ...DEFAULT_THEME_CONFIG.colors.light,
        text: '#ffffff',
        background: '#ffffff'
      };
      
      const result = ThemeValidator.validateThemeConfig({ 
        colors: { light: conflictingColors, dark: DEFAULT_THEME_CONFIG.colors.dark } 
      });
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Text color should not be the same as background color');
    });

    it('should warn about poor contrast between textSecondary and background', () => {
      const poorContrastColors = {
        ...DEFAULT_THEME_CONFIG.colors.light,
        textSecondary: '#ffffff',
        background: '#ffffff'
      };
      
      const result = ThemeValidator.validateThemeConfig({ 
        colors: { light: poorContrastColors, dark: DEFAULT_THEME_CONFIG.colors.dark } 
      });
      
      expect(result.warnings).toContain('Text secondary color should have better contrast with background');
    });
  });

  describe('validateSpacing', () => {
    it('should validate correct spacing configuration', () => {
      const spacing = DEFAULT_THEME_CONFIG.spacing;
      const result = ThemeValidator.validateThemeConfig({ spacing });
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect invalid spacing values', () => {
      const invalidSpacing = {
        ...DEFAULT_THEME_CONFIG.spacing,
        xs: ''
      };
      
      const result = ThemeValidator.validateThemeConfig({ spacing: invalidSpacing });
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid spacing value for xs: ');
    });

    it('should warn about non-progressive spacing values', () => {
      const nonProgressiveSpacing = {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '0.3rem', // Should be larger than sm
        lg: '1.5rem',
        xl: '2rem',
        '2xl': '3rem',
        '3xl': '4rem'
      };
      
      const result = ThemeValidator.validateThemeConfig({ spacing: nonProgressiveSpacing });
      
      expect(result.warnings.length).toBeGreaterThan(0);
    });
  });

  describe('validateTypography', () => {
    it('should validate correct typography configuration', () => {
      const typography = DEFAULT_THEME_CONFIG.typography;
      const result = ThemeValidator.validateThemeConfig({ typography });
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect empty font families', () => {
      const invalidTypography = {
        ...DEFAULT_THEME_CONFIG.typography,
        fontFamily: {
          sans: [],
          serif: ['Georgia'],
          mono: ['Fira Code']
        }
      };
      
      const result = ThemeValidator.validateThemeConfig({ typography: invalidTypography });
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Font family sans must be a non-empty array');
    });

    it('should detect invalid font size arrays', () => {
      const invalidTypography = {
        ...DEFAULT_THEME_CONFIG.typography,
        fontSize: {
          ...DEFAULT_THEME_CONFIG.typography.fontSize,
          xs: ['0.75rem'] as any // Missing line height
        }
      };
      
      const result = ThemeValidator.validateThemeConfig({ typography: invalidTypography });
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Font size xs must be an array with [fontSize, lineHeight]');
    });
  });

  describe('validateBreakpoints', () => {
    it('should validate correct breakpoint configuration', () => {
      const breakpoints = DEFAULT_THEME_CONFIG.breakpoints;
      const result = ThemeValidator.validateThemeConfig({ breakpoints });
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect invalid breakpoint values', () => {
      const invalidBreakpoints = {
        ...DEFAULT_THEME_CONFIG.breakpoints,
        sm: ''
      };
      
      const result = ThemeValidator.validateThemeConfig({ breakpoints: invalidBreakpoints });
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid breakpoint value for sm: ');
    });

    it('should warn about non-progressive breakpoint values', () => {
      const nonProgressiveBreakpoints = {
        xs: '475px',
        sm: '640px',
        md: '600px', // Should be larger than sm
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px'
      };
      
      const result = ThemeValidator.validateThemeConfig({ breakpoints: nonProgressiveBreakpoints });
      
      expect(result.warnings.length).toBeGreaterThan(0);
    });
  });

  describe('validateShadows', () => {
    it('should validate correct shadow configuration', () => {
      const shadows = DEFAULT_THEME_CONFIG.shadows;
      const result = ThemeValidator.validateThemeConfig({ shadows });
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect invalid shadow values', () => {
      const invalidShadows = {
        ...DEFAULT_THEME_CONFIG.shadows,
        md: ''
      };
      
      const result = ThemeValidator.validateThemeConfig({ shadows: invalidShadows });
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid shadow value for md: ');
    });
  });

  describe('validateThemeConfig', () => {
    it('should validate complete theme configuration', () => {
      const result = ThemeValidator.validateThemeConfig(DEFAULT_THEME_CONFIG);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate partial theme configuration', () => {
      const partialConfig = {
        colors: {
          light: DEFAULT_THEME_CONFIG.colors.light,
          dark: DEFAULT_THEME_CONFIG.colors.dark
        }
      };
      
      const result = ThemeValidator.validateThemeConfig(partialConfig);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accumulate errors from multiple sections', () => {
      const invalidConfig = {
        colors: {
          light: {
            ...DEFAULT_THEME_CONFIG.colors.light,
            primary: 'invalid-color'
          },
          dark: DEFAULT_THEME_CONFIG.colors.dark
        },
        spacing: {
          ...DEFAULT_THEME_CONFIG.spacing,
          xs: ''
        }
      };
      
      const result = ThemeValidator.validateThemeConfig(invalidConfig);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });

  describe('validateThemeCompatibility', () => {
    it('should validate compatible themes', () => {
      const theme1 = DEFAULT_THEME_CONFIG;
      const theme2 = { ...DEFAULT_THEME_CONFIG };
      
      const result = ThemeValidator.validateThemeCompatibility(theme1, theme2);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect incompatible themes', () => {
      const theme1 = DEFAULT_THEME_CONFIG;
      const theme2 = {
        ...DEFAULT_THEME_CONFIG,
        colors: {
          light: DEFAULT_THEME_CONFIG.colors.light
          // Missing dark theme
        }
      } as any;
      
      const result = ThemeValidator.validateThemeCompatibility(theme1, theme2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });
});

describe('createThemeValidationReport', () => {
  it('should create a success report for valid theme', () => {
    const report = createThemeValidationReport(DEFAULT_THEME_CONFIG);
    
    expect(report).toContain('Theme Validation Report');
    expect(report).toContain('Valid: ✅');
    expect(report).toContain('🎉 Perfect theme configuration!');
  });

  it('should create an error report for invalid theme', () => {
    const invalidConfig = {
      colors: {
        light: {
          ...DEFAULT_THEME_CONFIG.colors.light,
          primary: 'invalid-color'
        },
        dark: DEFAULT_THEME_CONFIG.colors.dark
      }
    };
    
    const report = createThemeValidationReport(invalidConfig);
    
    expect(report).toContain('Theme Validation Report');
    expect(report).toContain('Valid: ❌');
    expect(report).toContain('Errors (1):');
    expect(report).toContain('❌ Invalid hex color for primary: invalid-color');
  });

  it('should include warnings in the report', () => {
    const configWithWarnings = {
      colors: {
        light: {
          ...DEFAULT_THEME_CONFIG.colors.light,
          textSecondary: '#ffffff',
          background: '#ffffff'
        },
        dark: DEFAULT_THEME_CONFIG.colors.dark
      }
    };
    
    const report = createThemeValidationReport(configWithWarnings);
    
    expect(report).toContain('Warnings (1):');
    expect(report).toContain('⚠️  Text secondary color should have better contrast with background');
  });
});
