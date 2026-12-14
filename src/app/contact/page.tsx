import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with RC Man Karnataka via WhatsApp, Instagram, or the enquiry form.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact RC Man Karnataka",
    description:
      "Order RC cars on WhatsApp or connect with RC Man Karnataka for model availability and enquiries.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
