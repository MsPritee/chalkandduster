/**
 * Theme Validation Utilities
 * Provides type-safe validation for theme configurations
 */

import { ThemeConfig, ThemeColors, ThemeSpacing, ThemeTypography, ThemeBreakpoints, ThemeShadows } from '../types/theme';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class ThemeValidator {
  private static checkHexColor(color: string): boolean {
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexRegex.test(color);
  }

  public static isValidHexColor(color: string): boolean {
    return ThemeValidator.checkHexColor(color);
  }

  private static checkCSSValue(value: string): boolean {
    return typeof value === 'string' && value.length > 0;
  }

  public static isValidCSSValue(value: string): boolean {
    return ThemeValidator.checkCSSValue(value);
  }

  private static validateColors(colors: ThemeColors): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    Object.entries(colors).forEach(([colorKey, value]) => {
      if (!this.checkHexColor(value)) {
        errors.push(`Invalid hex color for ${colorKey}: ${value}`);
      }
    });

    // Check for sufficient contrast ratios (basic check)
    if (colors.text === colors.background) {
      errors.push('Text color should not be the same as background color');
    }

    if (colors.textSecondary === colors.background) {
      warnings.push('Text secondary color should have better contrast with background');
    }

    return { isValid: errors.length === 0, errors, warnings };
  }

  private static validateSpacing(spacing: ThemeSpacing): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    Object.entries(spacing).forEach(([spacingKey, value]) => {
      if (!this.checkCSSValue(value)) {
        errors.push(`Invalid spacing value for ${spacingKey}: ${value}`);
      }
    });

    // Check for logical progression
    const spacingValues = Object.values(spacing);
    const spacingKeys = Object.keys(spacing);
    for (let i = 1; i < spacingValues.length; i++) {
      const prev = parseFloat(spacingValues[i - 1]);
      const curr = parseFloat(spacingValues[i]);
      if (curr <= prev) {
        warnings.push(`Spacing should increase progressively: ${spacingKeys[i]} is not larger than previous value`);
      }
    }

    return { isValid: errors.length === 0, errors, warnings };
  }

  private static validateTypography(typography: ThemeTypography): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate font families
    Object.entries(typography.fontFamily).forEach(([fontKey, value]) => {
      if (!Array.isArray(value) || value.length === 0) {
        errors.push(`Font family ${fontKey} must be a non-empty array`);
      }
    });

    // Validate font sizes
    Object.entries(typography.fontSize).forEach(([sizeKey, value]) => {
      if (!Array.isArray(value) || value.length !== 2) {
        errors.push(`Font size ${sizeKey} must be an array with [fontSize, lineHeight]`);
      } else {
        const [fontSize, lineHeight] = value;
        if (!this.checkCSSValue(fontSize) || !this.checkCSSValue(lineHeight)) {
          errors.push(`Invalid font size values for ${sizeKey}: [${fontSize}, ${lineHeight}]`);
        }
      }
    });

    // Validate font weights
    Object.entries(typography.fontWeight).forEach(([weightKey, value]) => {
      if (!this.checkCSSValue(value)) {
        errors.push(`Invalid font weight for ${weightKey}: ${value}`);
      }
    });

    // Validate line heights
    Object.entries(typography.lineHeight).forEach(([heightKey, value]) => {
      if (!this.checkCSSValue(value)) {
        errors.push(`Invalid line height for ${heightKey}: ${value}`);
      }
    });

    return { isValid: errors.length === 0, errors, warnings };
  }

  private static validateBreakpoints(breakpoints: ThemeBreakpoints): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    Object.entries(breakpoints).forEach(([breakpointKey, value]) => {
      if (!this.checkCSSValue(value)) {
        errors.push(`Invalid breakpoint value for ${breakpointKey}: ${value}`);
      }
    });

    // Check for logical progression
    const breakpointKeys = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
    let prevValue = 0;
    
    breakpointKeys.forEach(key => {
      if (breakpoints[key as keyof ThemeBreakpoints]) {
        const currValue = parseInt(breakpoints[key as keyof ThemeBreakpoints]);
        if (currValue <= prevValue) {
          warnings.push(`Breakpoint ${key} should be larger than previous breakpoint`);
        }
        prevValue = currValue;
      }
    });

    return { isValid: errors.length === 0, errors, warnings };
  }

  private static validateShadows(shadows: ThemeShadows): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    Object.entries(shadows).forEach(([shadowKey, value]) => {
      if (!this.checkCSSValue(value)) {
        errors.push(`Invalid shadow value for ${shadowKey}: ${value}`);
      }
    });

    return { isValid: errors.length === 0, errors, warnings };
  }

  static validateThemeConfig(config: Partial<ThemeConfig>): ValidationResult {
    const allErrors: string[] = [];
    const allWarnings: string[] = [];

    if (config.colors) {
      if (config.colors.light) {
        const lightResult = this.validateColors(config.colors.light);
        allErrors.push(...lightResult.errors);
        allWarnings.push(...lightResult.warnings);
      }
      if (config.colors.dark) {
        const darkResult = this.validateColors(config.colors.dark);
        allErrors.push(...darkResult.errors);
        allWarnings.push(...darkResult.warnings);
      }
    }

    if (config.spacing) {
      const spacingResult = this.validateSpacing(config.spacing);
      allErrors.push(...spacingResult.errors);
      allWarnings.push(...spacingResult.warnings);
    }

    if (config.typography) {
      const typographyResult = this.validateTypography(config.typography);
      allErrors.push(...typographyResult.errors);
      allWarnings.push(...typographyResult.warnings);
    }

    if (config.breakpoints) {
      const breakpointsResult = this.validateBreakpoints(config.breakpoints);
      allErrors.push(...breakpointsResult.errors);
      allWarnings.push(...breakpointsResult.warnings);
    }

    if (config.shadows) {
      const shadowsResult = this.validateShadows(config.shadows);
      allErrors.push(...shadowsResult.errors);
      allWarnings.push(...shadowsResult.warnings);
    }

    return {
      isValid: allErrors.length === 0,
      errors: allErrors,
      warnings: allWarnings
    };
  }

  static validateThemeCompatibility(theme1: ThemeConfig, theme2: ThemeConfig): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check if both themes have the same structure
    const checkStructure = (obj1: any, obj2: any, path: string = '') => {
      Object.keys(obj1).forEach(key => {
        const currentPath = path ? `${path}.${key}` : key;
        
        if (!(key in obj2)) {
          errors.push(`Missing property in second theme: ${currentPath}`);
        } else if (typeof obj1[key] === 'object' && typeof obj2[key] === 'object') {
          checkStructure(obj1[key], obj2[key], currentPath);
        }
      });
    };

    checkStructure(theme1, theme2);

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

// Utility functions for common validation scenarios
export const validateThemeColor = (color: string): boolean => {
  return ThemeValidator.isValidHexColor(color);
};

export const validateCSSValue = (value: string): boolean => {
  return ThemeValidator.isValidCSSValue(value);
};

export const createThemeValidationReport = (config: Partial<ThemeConfig>): string => {
  const result = ThemeValidator.validateThemeConfig(config);
  
  let report = `Theme Validation Report\n`;
  report += `========================\n`;
  report += `Valid: ${result.isValid ? '✅' : '❌'}\n\n`;
  
  if (result.errors.length > 0) {
    report += `Errors (${result.errors.length}):\n`;
    result.errors.forEach(error => {
      report += `  ❌ ${error}\n`;
    });
    report += '\n';
  }
  
  if (result.warnings.length > 0) {
    report += `Warnings (${result.warnings.length}):\n`;
    result.warnings.forEach(warning => {
      report += `  ⚠️  ${warning}\n`;
    });
  }
  
  if (result.errors.length === 0 && result.warnings.length === 0) {
    report += '🎉 Perfect theme configuration!';
  }
  
  return report;
};
