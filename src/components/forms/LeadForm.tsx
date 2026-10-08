'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { createLead } from '@/lib/actions/crm.actions';

export default function LeadForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    // You can append phone and service to message if your CRM only takes name/email/message
    const service = formData.get('service');
    const phone = formData.get('phone');
    const projectDetails = formData.get('message');
    const combinedMessage = `Service Needed: ${service}\nPhone: ${phone}\nProject Details & Links: ${projectDetails}`;
    formData.set('message', combinedMessage);

    const res = await createLead(formData);

    if (res.success) {
      toast.success('Thanks! We will be in touch shortly.');
      (e.target as HTMLFormElement).reset();
    } else {
      toast.error(res.error || 'Failed to submit form.');
    }

    setIsSubmitting(false);
  };

  const inputClasses = "w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground";
  const labelClasses = "block text-sm font-medium text-foreground mb-2";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className={labelClasses}>Name</label>
          <input
            type="text"
            id="name"
            name="name"
            required
            placeholder="John Doe"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClasses}>Work Email</label>
          <input
            type="email"
            id="email"
            name="email"
            required
            placeholder="john@company.com"
            className={inputClasses}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="phone" className={labelClasses}>Phone</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            placeholder="+1 (555) 000-0000"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="service" className={labelClasses}>Service Needed</label>
          <select
            id="service"
            name="service"
            className={inputClasses}
          >
            <option value="Clipping Path">Clipping Path</option>
            <option value="Background Removal">Background Removal</option>
            <option value="High-End Retouching">High-End Retouching</option>
            <option value="Ghost Mannequin">Ghost Mannequin</option>
            <option value="Web Development">Web Development</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="message" className={labelClasses}>Project Details & File Links</label>
        <textarea
          id="message"
          name="message"
          required
          rows={4}
          placeholder="Tell us about your requirements or paste your Dropbox/WeTransfer link..."
          className={`${inputClasses} resize-none`}
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-primary hover:brightness-110 text-primary-foreground font-bold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-primary/30"
      >
        <Send className="w-5 h-5" />
        {isSubmitting ? 'Sending...' : 'Submit Request'}
      </button>
    </form>
  );
}
