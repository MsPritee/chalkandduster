import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { db } from "../firebase.ts";
import { collection, addDoc } from "firebase/firestore";
import logger from '../utils/logger';
import { useTheme } from './global/theme/ThemeProvider.tsx';

export default function ContactForm() {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    
    try {
      await addDoc(collection(db, "contactSubmissions"), formData);
      setSubmitStatus('success');
      setFormData({ name: "", email: "", message: "" }); // Reset form
    } catch (error) {
      logger.error("Error submitting form: ", error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
    logger.log('Form submitted:', formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-surface rounded-xl shadow-theme-lg p-6 sm:p-8 border border-border">
      <h3 className="text-2xl font-semibold mb-6 text-text">Get in Touch</h3>
      
      {submitStatus === 'success' && (
        <div 
          className="mb-4 p-4 bg-success/10 border border-success/30 rounded-lg"
          role="alert"
          aria-live="polite"
        >
          <p className="text-success">Message sent successfully!</p>
        </div>
      )}
      
      {submitStatus === 'error' && (
        <div 
          className="mb-4 p-4 bg-error/10 border border-error/30 rounded-lg"
          role="alert"
          aria-live="polite"
        >
          <p className="text-error">Failed to send message. Please try again.</p>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4" aria-label="Contact Form">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-1">
            Name <span className="text-error" aria-label="required">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            placeholder="Enter your name"
            onChange={handleChange}
            className="w-full rounded-lg border-border bg-background text-text shadow-theme-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
            required
            aria-required="true"
            aria-describedby="name-error"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-1">
            Email <span className="text-error" aria-label="required">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            placeholder="Enter your email"
            onChange={handleChange}
            className="w-full rounded-lg border-border bg-background text-text shadow-theme-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
            required
            aria-required="true"
            aria-describedby="email-error"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-text-secondary mb-1">
            Message <span className="text-error" aria-label="required">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            placeholder="Enter your message"
            onChange={handleChange}
            rows={4}
            className="w-full rounded-lg border-border bg-background text-text shadow-theme-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
            required
            aria-required="true"
            aria-describedby="message-error"
          />
        </div>

        <button 
          type="submit" 
          className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors shadow-theme-md w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          <Send className="h-5 w-5" aria-hidden="true" />
          {isSubmitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}