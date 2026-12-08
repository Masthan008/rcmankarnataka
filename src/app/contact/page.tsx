import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with RC Man Karnataka via WhatsApp, Instagram, or the enquiry form.",
};

export default function ContactPage() {
  return <ContactClient />;
}
