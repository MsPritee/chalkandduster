import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  className?: string;
  ariaLabel?: string;
  variant?: 'default' | 'gradient' | 'minimal';
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  className = '',
  ariaLabel,
  variant = 'default',
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      // Save current focus
      previousFocusRef.current = document.activeElement as HTMLElement;
      
      // Lock body scroll
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      
      // Focus trap: focus first focusable element
      const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    } else {
      // Restore body scroll
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      
      // Restore focus
      previousFocusRef.current?.focus();
    }

    return () => {
      // Cleanup: ensure scroll is restored
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    full: 'max-w-[95vw]',
  };

  const variantClasses = {
    default: 'bg-white border-gray-200',
    gradient: 'bg-gradient-to-br from-white via-gray-50 to-blue-50 border-blue-200',
    minimal: 'bg-white border-gray-100 shadow-xl',
  };

  const headerVariantClasses = {
    default: 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white',
    gradient: 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white',
    minimal: 'bg-gray-50 text-gray-900 border-b border-gray-200',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-label={ariaLabel || title}
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      {/* Modal Content */}
      <div
        ref={modalRef}
        className={`relative ${variantClasses[variant]} rounded-2xl shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden border transform transition-all ${className}`}
      >
        {/* Header */}
        <div className={`${headerVariantClasses[variant]} p-4 sm:p-6 flex items-center justify-between rounded-t-2xl`}>
          <h2
            id="modal-title"
            className={`text-xl sm:text-2xl font-bold flex items-center gap-3 ${
              variant === 'minimal' ? 'text-gray-900' : 'text-white'
            }`}
          >
            {title}
          </h2>
          {showCloseButton && (
            <button
              onClick={onClose}
              className={`transition-colors p-2 hover:bg-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                variant === 'minimal' 
                  ? 'text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:ring-gray-500 focus:ring-offset-gray-50'
                  : 'text-white hover:text-gray-200 focus:ring-white focus:ring-offset-indigo-500'
              }`}
              aria-label="Close modal"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)] p-4 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;

