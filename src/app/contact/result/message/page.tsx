import type { Metadata } from "next";
import ContactOutcome from "../ContactOutcome";

export const metadata: Metadata = {
  title: "Contact | Nik Malhotra",
  robots: { index: false },
};

export default function ContactMessageError() {
  return <ContactOutcome outcome="message" />;
}
