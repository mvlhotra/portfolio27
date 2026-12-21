import type { Metadata } from "next";
import ContactForm from "./ContactForm";
import "./contact.css";

export const metadata: Metadata = { title: "Contact | Nik Malhotra" };

export default function Contact() {
  return (
    <section className="contact wrap page-top" aria-labelledby="contact-title">
      <h1 className="h1" id="contact-title">Contact</h1>
      <p className="lead-text contact-intro">
        Send me a message here and I&apos;ll reply by email.
      </p>
      <ContactForm />
    </section>
  );
}
