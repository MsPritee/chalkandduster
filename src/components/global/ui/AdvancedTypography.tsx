import React from 'react';
import { LucideIcon } from 'lucide-react';

// Responsive default sizes from global/Typography.tsx
const responsiveDefaultSizes = {
  h1: 'text-4xl md:text-5xl lg:text-6xl',
  h2: 'text-3xl md:text-4xl lg:text-5xl',
  h3: 'text-2xl md:text-3xl lg:text-4xl',
  h4: 'text-xl md:text-2xl lg:text-3xl',
  h5: 'text-lg md:text-xl',
  h6: 'text-base md:text-lg',
  body1: 'text-base md:text-lg',
  body2: 'text-sm md:text-base',
  body3: 'text-xs md:text-sm',
  caption: 'text-xs',
  overline: 'text-xs'
};

// Advanced Typography System with Theme Support
export interface AdvancedTypographyProps {
  children: React.ReactNode;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2' | 'body3' | 'caption' | 'overline';
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
  weight?: 'thin' | 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  color?: 'primary' | 'secondary' | 'text' | 'text-secondary' | 'text-muted' | 'error' | 'warning' | 'success' | 'info';
  align?: 'left' | 'center' | 'right' | 'justify';
  leading?: 'none' | 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  tracking?: 'tighter' | 'tight' | 'normal' | 'wide' | 'wider' | 'widest';
  truncate?: boolean;
  gradient?: boolean;
  animate?: boolean;
  onClick?: () => void;
}

export const AdvancedTypography: React.FC<AdvancedTypographyProps> = ({
  children,
  className = '',
  as: Component = 'p',
  variant = 'body1',
  size,
  weight,
  color,
  align,
  leading,
  tracking,
  truncate = false,
  gradient = false,
  animate = false,
  onClick,
}) => {
  // Base classes
  let classes = 'transition-all duration-200';

  // Variant classes
  const variantClasses = {
    h1: 'font-bold tracking-tight',
    h2: 'font-bold tracking-tight',
    h3: 'font-semibold tracking-tight',
    h4: 'font-semibold tracking-tight',
    h5: 'font-semibold tracking-normal',
    h6: 'font-semibold tracking-normal',
    body1: 'font-normal tracking-normal',
    body2: 'font-normal tracking-normal',
    body3: 'font-light tracking-normal',
    caption: 'font-medium tracking-normal',
    overline: 'font-semibold tracking-widest uppercase',
  };

  // Size classes
  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
    '3xl': 'text-3xl',
    '4xl': 'text-4xl',
    '5xl': 'text-5xl',
    '6xl': 'text-6xl',
  };

  // Weight classes
  const weightClasses = {
    thin: 'font-thin',
    light: 'font-light',
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
    extrabold: 'font-extrabold',
    black: 'font-black',
  };

  // Color classes (theme-aware)
  const colorClasses = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    text: 'text-text',
    'text-secondary': 'text-text-secondary',
    'text-muted': 'text-text-muted',
    error: 'text-error',
    warning: 'text-warning',
    success: 'text-success',
    info: 'text-info',
  };

  // Alignment classes
  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
    justify: 'text-justify',
  };

  // Line height classes
  const leadingClasses = {
    none: 'leading-none',
    tight: 'leading-tight',
    snug: 'leading-snug',
    normal: 'leading-normal',
    relaxed: 'leading-relaxed',
    loose: 'leading-loose',
  };

  // Letter spacing classes
  const trackingClasses = {
    tighter: 'tracking-tighter',
    tight: 'tracking-tight',
    normal: 'tracking-normal',
    wide: 'tracking-wide',
    wider: 'tracking-wider',
    widest: 'tracking-widest',
  };

  // Apply classes
  classes += ` ${variantClasses[variant]}`;
  
  // Use responsive default sizes if no explicit size is provided
  if (size) {
    classes += ` ${sizeClasses[size]}`;
  } else {
    classes += ` ${responsiveDefaultSizes[variant]}`;
  }
  
  if (weight) classes += ` ${weightClasses[weight]}`;
  if (color) classes += ` ${colorClasses[color]}`;
  if (align) classes += ` ${alignClasses[align]}`;
  if (leading) classes += ` ${leadingClasses[leading]}`;
  if (tracking) classes += ` ${trackingClasses[tracking]}`;
  if (truncate) classes += ' truncate';
  if (gradient) classes += ' bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent';
  if (animate) classes += ' animate-fade-in';

  return (
    <Component className={`${classes} ${className}`} onClick={onClick}>
      {children}
    </Component>
  );
};

// Enhanced Link Components
export interface AdvancedLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'muted' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  underline?: 'none' | 'hover' | 'always';
  external?: boolean;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
}

export const AdvancedLink: React.FC<AdvancedLinkProps> = ({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  underline = 'hover',
  external = false,
  icon: Icon,
  iconPosition = 'left',
  href,
  ...props
}) => {
  let classes = 'inline-flex items-center gap-2 transition-all duration-200 font-medium';

  // Variant classes with enhanced hover effects
  const variantClasses = {
    primary: 'text-primary hover:text-primary/80 hover:scale-105 transform',
    secondary: 'text-text-secondary hover:text-primary hover:bg-surface hover:translate-x-1 hover:shadow-sm rounded-lg px-2 py-1 -mx-2 -my-1',
    muted: 'text-text-muted hover:text-text-secondary hover:bg-surface/50 hover:scale-105 transform',
    ghost: 'text-transparent hover:text-text hover:bg-surface hover:shadow-md rounded-lg px-2 py-1 -mx-2 -my-1',
  };

  // Size classes
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  // Underline classes
  const underlineClasses = {
    none: 'no-underline',
    hover: 'no-underline hover:underline',
    always: 'underline',
  };

  classes += ` ${variantClasses[variant]} ${sizeClasses[size]} ${underlineClasses[underline]}`;

  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`${classes} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />}
      {children}
      {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />}
    </a>
  );
};

// Enhanced Components (Backward Compatible)
export const EnhancedHeading1: React.FC<{ 
  children: React.ReactNode; 
  className?: string; 
  gradient?: boolean;
  animate?: boolean;
}> = ({ 
  children, 
  className = '',
  gradient = false,
  animate = false
}) => (
  <AdvancedTypography 
    variant="h1" 
    size="4xl" 
    weight="bold" 
    leading="tight" 
    className={className}
    gradient={gradient}
    animate={animate}
  >
    {children}
  </AdvancedTypography>
);

export const EnhancedHeading2: React.FC<{ 
  children: React.ReactNode; 
  className?: string; 
  gradient?: boolean;
  animate?: boolean;
}> = ({ 
  children, 
  className = '',
  gradient = false,
  animate = false
}) => (
  <AdvancedTypography 
    variant="h2" 
    size="3xl" 
    weight="bold" 
    leading="tight" 
    className={className}
    gradient={gradient}
    animate={animate}
  >
    {children}
  </AdvancedTypography>
);

export const EnhancedHeading3: React.FC<{ 
  children: React.ReactNode; 
  className?: string; 
  gradient?: boolean;
  animate?: boolean;
}> = ({ 
  children, 
  className = '',
  gradient = false,
  animate = false
}) => (
  <AdvancedTypography 
    variant="h3" 
    size="2xl" 
    weight="semibold" 
    leading="snug" 
    className={className}
    gradient={gradient}
    animate={animate}
  >
    {children}
  </AdvancedTypography>
);

export const EnhancedHeading4: React.FC<{ 
  children: React.ReactNode; 
  className?: string; 
  gradient?: boolean;
  animate?: boolean;
}> = ({ 
  children, 
  className = '',
  gradient = false,
  animate = false
}) => (
  <AdvancedTypography 
    variant="h4" 
    size="xl" 
    weight="semibold" 
    leading="snug" 
    className={className}
    gradient={gradient}
    animate={animate}
  >
    {children}
  </AdvancedTypography>
);

export const EnhancedBodyText: React.FC<{ 
  children: React.ReactNode; 
  className?: string; 
  size?: 'sm' | 'base' | 'lg';
  leading?: 'none' | 'tight' | 'snug' | 'normal' | 'relaxed' | 'loose';
  color?: 'primary' | 'secondary' | 'text' | 'text-secondary' | 'text-muted';
  animate?: boolean;
}> = ({ 
  children, 
  className = '',
  size = 'base',
  leading = 'normal',
  color = 'text',
  animate = false
}) => (
  <AdvancedTypography 
    variant="body1" 
    size={size} 
    leading={leading}
    color={color}
    animate={animate}
    className={className}
  >
    {children}
  </AdvancedTypography>
);

export const EnhancedCaption: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
  color?: 'text-muted' | 'text-secondary';
  align?: 'left' | 'center' | 'right';
}> = ({ 
  children, 
  className = '',
  color = 'text-muted',
  align = 'left'
}) => (
  <AdvancedTypography 
    variant="caption" 
    size="xs" 
    color={color}
    align={align}
    className={className}
  >
    {children}
  </AdvancedTypography>
);

// Advanced Text Utilities
export const TextGradient: React.FC<{ 
  children: React.ReactNode; 
  from?: string; 
  to?: string;
  className?: string;
}> = ({ 
  children, 
  from = 'primary', 
  to = 'secondary',
  className = ''
}) => (
  <span className={`bg-gradient-to-r from-${from} to-${to} bg-clip-text text-transparent ${className}`}>
    {children}
  </span>
);

export const TextHighlight: React.FC<{ 
  children: React.ReactNode; 
  color?: 'yellow' | 'blue' | 'green' | 'red' | 'purple';
  className?: string;
}> = ({ 
  children, 
  color = 'yellow',
  className = ''
}) => (
  <span className={`bg-${color}-200 dark:bg-${color}-800 px-1 rounded ${className}`}>
    {children}
  </span>
);

export const TextCode: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
  size?: 'sm' | 'base';
}> = ({ 
  children, 
  className = '',
  size = 'sm'
}) => {
  const sizeClasses = {
    sm: 'text-xs px-1 py-0.5',
    base: 'text-sm px-2 py-1',
  };

  return (
    <code className={`bg-surface border border-border rounded ${sizeClasses[size]} font-mono text-text-secondary ${className}`}>
      {children}
    </code>
  );
};

export const TextBlockquote: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
  variant?: 'default' | 'bordered' | 'highlighted';
}> = ({ 
  children, 
  className = '',
  variant = 'default'
}) => {
  const variantClasses = {
    default: 'border-l-4 border-border pl-4 italic text-text-secondary',
    bordered: 'border-l-4 border-primary pl-4 italic text-text',
    highlighted: 'bg-surface border-l-4 border-primary pl-4 italic text-text rounded-r',
  };

  return (
    <blockquote className={`${variantClasses[variant]} ${className}`}>
      {children}
    </blockquote>
  );
};

// List Components
export interface AdvancedListProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'unordered' | 'ordered' | 'check' | 'arrow' | 'none';
  spacing?: 'sm' | 'md' | 'lg';
  iconColor?: string;
}

export const AdvancedList: React.FC<AdvancedListProps> = ({ 
  children, 
  className = '',
  variant = 'unordered',
  spacing = 'md',
  iconColor = 'text-primary'
}) => {
  const spacingClasses = {
    sm: 'space-y-1',
    md: 'space-y-2',
    lg: 'space-y-3',
  };

  const Component = variant === 'ordered' ? 'ol' : 'ul';
  
  return (
    <Component className={`${spacingClasses[spacing]} ${className}`}>
      {children}
    </Component>
  );
};

export interface AdvancedListItemProps {
  children: React.ReactNode;
  className?: string;
  icon?: LucideIcon;
  iconColor?: string;
  marker?: string;
}

export const AdvancedListItem: React.FC<AdvancedListItemProps> = ({ 
  children, 
  className = '',
  icon: Icon,
  iconColor = 'text-primary',
  marker
}) => (
  <li className={`flex items-start gap-2 text-text-secondary ${className}`}>
    {Icon && <Icon className={`w-4 h-4 mt-0.5 ${iconColor} flex-shrink-0`} />}
    {marker && <span className={`${iconColor} font-semibold`}>{marker}</span>}
    <span>{children}</span>
  </li>
);

// Responsive Typography
export const ResponsiveText: React.FC<{
  children: React.ReactNode;
  sizes: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
  };
  className?: string;
}> = ({ children, sizes, className = '' }) => {
  const sizeClasses = Object.entries(sizes)
    .map(([breakpoint, size]) => {
      const prefix = breakpoint === 'xs' ? '' : `${breakpoint}:`;
      return `${prefix}${size}`;
    })
    .join(' ');

  return <span className={`${sizeClasses} ${className}`}>{children}</span>;
};

// Animated Text
export const AnimatedText: React.FC<{
  children: React.ReactNode;
  animation?: 'fade-in' | 'slide-up' | 'slide-down' | 'typewriter' | 'bounce';
  delay?: number;
  className?: string;
}> = ({ 
  children, 
  animation = 'fade-in',
  delay = 0,
  className = ''
}) => {
  const animationClasses = {
    'fade-in': 'animate-fade-in',
    'slide-up': 'animate-slide-up',
    'slide-down': 'animate-slide-down',
    'typewriter': 'animate-typewriter',
    'bounce': 'animate-bounce',
  };

  return (
    <span 
      className={`${animationClasses[animation]} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </span>
  );
};

// Text with Icon
export const TextWithIcon: React.FC<{
  children: React.ReactNode;
  icon: LucideIcon;
  position?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
  iconColor?: string;
  className?: string;
}> = ({ 
  children, 
  icon: Icon,
  position = 'left',
  size = 'md',
  iconColor = 'text-primary',
  className = ''
}) => {
  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const layoutClasses = {
    left: 'flex items-center gap-2',
    right: 'flex items-center gap-2 flex-row-reverse',
    top: 'flex flex-col items-center gap-1',
    bottom: 'flex flex-col items-center gap-1 flex-col-reverse',
  };

  return (
    <div className={`${layoutClasses[position]} ${className}`}>
      <Icon className={`${iconSizes[size]} ${iconColor}`} />
      <span>{children}</span>
    </div>
  );
};

// Backward Compatibility Exports from ui/Typography.tsx
export const Heading1: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <h1 className={`text-4xl md:text-5xl font-bold tracking-tight text-gray-900 ${className}`}>
    {children}
  </h1>
);

export const Heading2: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <h2 className={`text-3xl md:text-4xl font-bold tracking-tight text-gray-900 ${className}`}>
    {children}
  </h2>
);

export const Heading3: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <h3 className={`text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 ${className}`}>
    {children}
  </h3>
);

export const Heading4: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <h4 className={`text-xl md:text-2xl font-semibold tracking-tight text-gray-900 ${className}`}>
    {children}
  </h4>
);

export const Heading5: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <h5 className={`text-lg md:text-xl font-semibold tracking-tight text-gray-900 ${className}`}>
    {children}
  </h5>
);

export const Heading6: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <h6 className={`text-base md:text-lg font-semibold tracking-tight text-gray-900 ${className}`}>
    {children}
  </h6>
);

export const BodyText: React.FC<{ children: React.ReactNode; className?: string; size?: 'sm' | 'base' | 'lg' }> = ({ 
  children, 
  className = '',
  size = 'base'
}) => {
  const sizeClasses = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg'
  };
  
  return (
    <p className={`${sizeClasses[size]} leading-relaxed text-gray-600 ${className}`}>
      {children}
    </p>
  );
};

export const Caption: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => (
  <p className={`text-xs text-gray-500 ${className}`}>
    {children}
  </p>
);

// Backward Compatibility from global/Typography.tsx
export interface TypographyProps {
  children: React.ReactNode;
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  color?: 'primary' | 'secondary' | 'text' | 'text-secondary' | 'white';
  alignment?: 'left' | 'center' | 'right';
  animated?: boolean;
  animationDelay?: string;
  gradient?: boolean;
  className?: string;
}

const Typography: React.FC<TypographyProps> = ({
  children,
  variant = 'p',
  size,
  weight = 'normal',
  color = 'text',
  alignment = 'left',
  animated = false,
  animationDelay = '0s',
  gradient = false,
  className = ''
}) => {
  const variantClasses = {
    h1: 'font-bold tracking-tight',
    h2: 'font-bold tracking-tight',
    h3: 'font-semibold tracking-tight',
    h4: 'font-semibold',
    p: 'leading-relaxed',
    span: 'inline-block'
  };

  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
    '3xl': 'text-3xl',
    '4xl': 'text-4xl',
    '5xl': 'text-5xl',
    '6xl': 'text-6xl'
  };

  const weightClasses = {
    light: 'font-light',
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
    extrabold: 'font-extrabold'
  };

  const colorClasses = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    text: 'text-text',
    'text-secondary': 'text-text-secondary',
    white: 'text-white'
  };

  const alignmentClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  };

  const animationClasses = animated 
    ? 'animate-fade-in-up opacity-0' 
    : '';

  const gradientClasses = gradient 
    ? 'bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent' 
    : '';

  const defaultSizes = {
    h1: 'text-4xl md:text-5xl lg:text-6xl',
    h2: 'text-3xl md:text-4xl lg:text-5xl',
    h3: 'text-2xl md:text-3xl lg:text-4xl',
    h4: 'text-xl md:text-2xl lg:text-3xl',
    p: 'text-base md:text-lg',
    span: 'text-inherit'
  };

  const finalSizeClass = size ? sizeClasses[size] : defaultSizes[variant];

  const Tag = variant as keyof JSX.IntrinsicElements;

  return (
    <Tag 
      className={`
        ${variantClasses[variant]}
        ${finalSizeClass}
        ${weightClasses[weight]}
        ${colorClasses[color]}
        ${alignmentClasses[alignment]}
        ${animationClasses}
        ${gradientClasses}
        ${className}
      `}
      style={{
        animationDelay: animated ? animationDelay : '0s'
      }}
    >
      {children}
    </Tag>
  );
};

export default Typography;
