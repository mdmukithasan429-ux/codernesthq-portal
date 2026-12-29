"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Send } from "lucide-react";

interface LeadFormData {
  name: string;
  email: string;
  message?: string;
  service?: string;
}

export function LeadForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (data: LeadFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Submission failed");
      }

      setSuccess(true);
      toast.success("Thank you! Your message has been received.");
      router.push("/thank-you");
    } catch (error: any) {
      console.error("Lead submission error", error);
      toast.error(
        error.error || "Something went wrong. Please try again later."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-12 md:py-16 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 md:px-6 max-w-2xl">
        <div className="max-w-md mx-auto text-center">
          <div className="w-12 h-12 mx-auto mb-6 bg-blue-600 rounded-lg flex items-center justify-center">
            <Send className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold md:text-3xl text-gray-900 dark:text-gray-100 mb-4">
            Get in Touch
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Have a project in mind? Fill out the form below and I'll get back to you within 24 hours.
          </p>

          {success && (
            <div className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 rounded-md p-6 mb-8">
              <p className="text-center">
                Thank you! I'll review your message and get back to you soon.
              </p>
            </div>
          )}

          {!success && !isSubmitting && (
            <form
              ref={formRef}
              onSubmit={(e) => {
                e.preventDefault();
                if (!formRef.current) return;
                const formData = new FormData(formRef.current);
                const data: LeadFormData = {
                  name: formData.get("name") as string,
                  email: formData.get("email") as string,
                  message: formData.get("message") as string,
                  service: formData.get("service") as string,
                };
                handleSubmit(data);
              }}
              className="space-y-6"
            >
              <div>
                <label
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  htmlFor="name
"
                >
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  required
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-gray-600 shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  htmlFor="email"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-gray-600 shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  htmlFor="message"
                >
                  Message (optional)
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  placeholder="Tell me about your project..."
                  className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-gray-600 shadow-sm focus:ring-blue-500 focus:border-blue-500 resize transition-colors"
                />
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  htmlFor="service"
                >
                  Service Interest (optional)
                </label>
                <select
                  id="service"
                  name="service"
                  className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-gray-600 shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">Any service</option>
                  <option value="web-design">Web Design</option>
                  <option value="branding">Branding</option>
                  <option value="seo">SEO</option>
                  <option value="marketing">Marketing</option>
                  <option value="consulting">Consulting</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-6 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}

          {!success && isSubmitting && (
            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">Sending your message...</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}