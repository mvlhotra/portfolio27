import { notFound } from "next/navigation";
import { messages } from "@/lib/contact/messages";
import "../../contact.css";

export const metadata = { title: "Contact | Nik Malhotra", robots: { index: false } };

export function generateStaticParams() {
  return Object.keys(messages).map((outcome) => ({ outcome }));
}

export default async function ContactResult({ params }: PageProps<"/contact/result/[outcome]">) {
  const { outcome } = await params;
  if (!Object.hasOwn(messages, outcome)) notFound();

  return (
    <section className="contact wrap page-top">
      <h1 className="h1">Contact</h1>
      <div className="contact-sent">
        <p>{messages[outcome as keyof typeof messages]}</p>
        <a className="link" href="/contact">
          {outcome === "sent" ? "Send another message" : "Contact"}
        </a>
      </div>
    </section>
  );
}
