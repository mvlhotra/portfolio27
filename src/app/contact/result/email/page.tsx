import type { Metadata } from "next";
import ContactOutcome from "../ContactOutcome";

export const metadata: Metadata = {
  title: "Contact | Nik Malhotra",
  robots: { index: false },
};

export default function ContactEmailError() {
  return <ContactOutcome outcome="email" />;
}
