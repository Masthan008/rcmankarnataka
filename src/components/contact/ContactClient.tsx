"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { BRAND_CONFIG } from "@/config/brand";
import {
  WHATSAPP_CONFIG,
  buildWhatsAppUrl,
  formatGeneralWhatsAppMessage,
} from "@/config/whatsapp";

interface FormState {
  name: string;
  phone: string;
  email: string;
  interest: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  phone: "",
  email: "",
  interest: "General RC Enquiry",
  message: "",
};

export function ContactClient() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {}
  );
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) nextErrors.name = "Please enter your name.";
    if (!form.phone.trim() || form.phone.replace(/[^\d]/g, "").length < 8) {
      nextErrors.phone = "Please enter a valid contact number.";
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Please write at least 10 characters in your message.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setDemoSubmitted(true);
  };

  const customWhatsAppHref = buildWhatsAppUrl(
    [
      "Hello RC Man Karnataka!",
      "",
      `Name: ${form.name || "[Not provided]"}`,
      `Interest: ${form.interest}`,
      `Message: ${form.message || "I would like to enquire about RC cars."}`,
      "",
      "Thank you!",
    ].join("\n")
  );

  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      {/* Header */}
      <section className="bg-[#111111] text-white py-14 sm:py-20 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] block mb-3">
            Connect With Us
          </span>
          <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.92] uppercase">
            Contact RC Man Karnataka
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#929292] max-w-2xl leading-relaxed">
            Have questions about RC car models, scale options, or availability?
            Start a direct WhatsApp chat or preview the contact enquiry form
            below.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Direct Channels & Placeholders */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-[#111111] text-white p-7 sm:p-8 border border-[#111111]">
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[#FF8500] block mb-2">
                Primary Contact Channel
              </span>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase">
                Chat on WhatsApp
              </h2>
              <p className="mt-2.5 text-sm text-[#929292] leading-relaxed">
                WhatsApp is the fastest way to ask about RC models, confirm
                availability, and coordinate orders.
              </p>
              <a
                href={buildWhatsAppUrl(formatGeneralWhatsAppMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full py-3.5 px-5 bg-[#E52B20] hover:bg-[#FF8500] text-white font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Open WhatsApp Chat</span>
              </a>
              <p className="mt-3 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] text-[#929292]">
                Configured Number: {WHATSAPP_CONFIG.displayNumber}
              </p>
            </div>

            <div className="bg-white border border-[#111111]/12 p-7 sm:p-8 flex flex-col gap-5">
              <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#E52B20]">
                Business Details
              </h3>

              <div className="flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-[#111111] mt-1 shrink-0" />
                <div>
                  <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292]">
                    Mobile &amp; WhatsApp
                  </p>
                  <a
                    href={BRAND_CONFIG.contact.phoneHref}
                    className="text-sm font-medium mt-0.5 block hover:text-[#E52B20] transition-colors"
                  >
                    {BRAND_CONFIG.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#111111] mt-1 shrink-0" />
                <div>
                  <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292]">
                    Email
                  </p>
                  <p className="text-sm font-medium mt-0.5 break-all">
                    {BRAND_CONFIG.contact.emailDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#111111] mt-1 shrink-0" />
                <div>
                  <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292]">
                    Location
                  </p>
                  <p className="text-sm font-medium mt-0.5">
                    {BRAND_CONFIG.contact.locationDisplay}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#111111]/10">
                <a
                  href={BRAND_CONFIG.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:text-[#E52B20]"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>Instagram: {BRAND_CONFIG.social.instagramHandle}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Enquiry Form (Frontend Validation + Demo Submission State) */}
          <div className="lg:col-span-7 bg-white border border-[#111111]/12 p-7 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#111111]/12 mb-7">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase tracking-tight">
                  Send an Enquiry
                </h2>
                <p className="text-xs text-[#555555] mt-1">
                  Fill in your enquiry below and send it straight to RC Man Karnataka on WhatsApp.
                </p>
              </div>
            </div>

            {demoSubmitted ? (
              <div className="bg-[#F5F2EC] border border-[#111111]/15 p-8">
                <div className="flex items-center gap-3 text-[#E52B20]">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase text-[#111111]">
                    Enquiry Ready for WhatsApp
                  </h3>
                </div>
                <p className="mt-3 text-sm text-[#444444] leading-relaxed">
                  Your enquiry is ready. To send it directly to RC Man Karnataka,
                  use the WhatsApp button below.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={customWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#E52B20] hover:bg-[#FF8500] text-white px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Send This Enquiry via WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoSubmitted(false);
                      setForm(INITIAL_FORM);
                      setErrors({});
                    }}
                    className="border border-[#111111]/25 hover:border-[#111111] px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Reset Form
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#555555] mb-2"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, name: e.target.value }))
                      }
                      placeholder="Full name"
                      className="w-full bg-[#F5F2EC] border border-[#111111]/18 focus:border-[#111111] px-4 py-3 text-sm focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-[#E52B20]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#555555] mb-2"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, phone: e.target.value }))
                      }
                      placeholder="+91 98XXX XXXXX"
                      className="w-full bg-[#F5F2EC] border border-[#111111]/18 focus:border-[#111111] px-4 py-3 text-sm focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-[#E52B20]">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#555555] mb-2"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full bg-[#F5F2EC] border border-[#111111]/18 focus:border-[#111111] px-4 py-3 text-sm focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-[#E52B20]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-interest"
                      className="block font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#555555] mb-2"
                    >
                      Category Interest
                    </label>
                    <select
                      id="contact-interest"
                      value={form.interest}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, interest: e.target.value }))
                      }
                      className="w-full bg-[#F5F2EC] border border-[#111111]/18 focus:border-[#111111] px-4 py-3 text-sm focus:outline-none cursor-pointer"
                    >
                      <option>General RC Enquiry</option>
                      <option>RC Monster Trucks</option>
                      <option>RC Off-Road Cars</option>
                      <option>RC Drift Cars</option>
                      <option>RC Racing Cars</option>
                      <option>RC Crawlers</option>
                      <option>RC Stunt Cars</option>
                      <option>RC Construction Toys</option>
                      <option>RC Rally Cars</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#555555] mb-2"
                  >
                    Your Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, message: e.target.value }))
                    }
                    placeholder="Tell us what kind of RC driving style or model you are looking for..."
                    className="w-full bg-[#F5F2EC] border border-[#111111]/18 focus:border-[#111111] px-4 py-3 text-sm focus:outline-none resize-y"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-[#E52B20]">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="bg-[#111111] hover:bg-[#E52B20] text-white px-7 py-4 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                  >
                    Prepare Enquiry
                  </button>
                  <a
                    href={customWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-[#E52B20] text-[#E52B20] hover:bg-[#E52B20] hover:text-white px-6 py-4 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Send via WhatsApp Instead</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
