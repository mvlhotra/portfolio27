import { messages } from "@/lib/contact/messages";
import "../contact.css";

export type Outcome = keyof typeof messages;

const linkedInUrl = "https://linkedin.com/in/mvlhotra";

function OutcomeBody({ outcome }: { outcome: Outcome }) {
  const linkedIn = <a className="link" href={linkedInUrl}>LinkedIn</a>;
  if (outcome === "sent") {
    return <p>Thanks. I&apos;ll reply by email.</p>;
  }
  if (outcome === "failed") {
    return (
      <p>
        Wait a minute, then send it again from the form. If it fails twice, message me on{" "}
        {linkedIn} instead.
      </p>
    );
  }
  if (outcome === "limited") {
    return (
      <p>
        {messages.limited} Wait a few minutes, then send it again, or message me on {linkedIn}.
      </p>
    );
  }
  return <p>{messages[outcome]}</p>;
}

export default function ContactOutcome({ outcome }: { outcome: Outcome }) {
  const sent = outcome === "sent";
  return (
    <section className="contact wrap page-top" aria-labelledby="contact-title">
      <h1 className="h1" id="contact-title">Contact</h1>
      <div className={sent ? "contact-sent" : "contact-failure contact-outcome"}>
        <h2 className={sent ? "h2" : "h3"}>{sent ? messages.sent : messages.failed}</h2>
        <OutcomeBody outcome={outcome} />
        <a className="link" href="/contact">
          {sent ? "Send another message" : "Back to the form"}
        </a>
      </div>
    </section>
  );
}
