import React from 'react';
import { Youtube, Instagram, Twitter } from 'lucide-react';
import ContactForm from '../components/ContactForm';

export default function Contact() {
  return (
    <div className="py-16">
      <div className="container-custom">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4 text-text">Get in Touch</h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 h-full">
          {/* Contact Information */}
          <div className="flex flex-col h-full">
            <div className="bg-surface border border-border rounded-xl shadow-theme-md p-8 flex-grow">
              <h2 className="text-2xl font-semibold mb-6 text-text">Contact Information</h2>
              

              <div className="space-y-6">
                {/* YouTube */}
                <a
                  href="https://www.youtube.com/@chalkandduster_kbb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center p-3 gap-4 text-text-secondary hover:text-error transition-all"
                >
                  <div className="p-3 bg-error/10 rounded-lg border border-border">
                    <Youtube className="h-6 w-6 text-error" />
                  </div>
                  <span className="font-semibold text-text">YouTube</span>
                </a>

                {/* Instagram */}
                <a
                  href="https://instagram.com/chalkandduster_kbb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center p-3 gap-4 text-text-secondary hover:text-accent transition-all"
                >
                  <div className="p-3 bg-accent/10 rounded-lg border border-border">
                    <Instagram className="h-6 w-6 text-accent" />
                  </div>
                  <span className="font-semibold text-text">Instagram</span>
                </a>

                 {/* YouTube */}
                 <a
                  href="https://www.youtube.com/@codewithpritee"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center p-3 gap-4 text-text-secondary hover:text-error transition-all"
                >
                  <div className="p-3 bg-error/10 rounded-lg border border-border">
                    <Youtube className="h-6 w-6 text-error" />
                  </div>
                  <span className="font-semibold text-text">YouTube</span>
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}