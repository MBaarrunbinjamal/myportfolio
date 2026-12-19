import { useEffect, useState } from "react";
import emailjs from "@emailjs/browser";
import "./Contact.css";

const EMAILJS = {
  publicKey: "_djfa7HO2PeGX42Xz",
  notify: { service: "service_h0cad7s", template: "template_putu4cn" },
  reply: { service: "service_ct3vbj9", template: "template_85d54dn" },
};

const channels = [
  { label: "Email", value: "mbaarrun2008@gmail.com", href: "mailto:mbaarrun2008@gmail.com" },
  {
    label: "WhatsApp",
    value: "Start a chat",
    href: "https://wa.me/923188568037?text=Hi%20Baarrun%2C%20I%20saw%20your%20portfolio!",
    external: true,
  },
  { label: "LinkedIn", value: "in/MBaarrun", href: "https://linkedin.com/in/MBaarrun", external: true },
  { label: "GitHub", value: "MBaarrunbinjamal", href: "https://github.com/MBaarrunbinjamal", external: true },
];

const fields = [
  { name: "name", type: "text", autoComplete: "name" },
  { name: "email", type: "email", autoComplete: "email" },
  { name: "subject", type: "text", autoComplete: "off" },
  { name: "message", type: "textarea", autoComplete: "off" },
];

const empty = { name: "", email: "", subject: "", message: "", website: "" };

const messages = {
  idle: "awaiting input",
  sending: "encrypting and transmitting...",
  sent: "transmission received. a confirmation is on its way to your inbox.",
  error: "transmission failed. please try again or use one of the channels on the left.",
};

export default function Contact({ onStatus }) {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (onStatus) onStatus(status);
  }, [status, onStatus]);

  const handle = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (status === "sent" || status === "error") setStatus("idle");
  };

  const submit = (event) => {
    event.preventDefault();
    if (status === "sending") return;
    if (form.website) {
      setForm(empty);
      setStatus("sent");
      return;
    }
    setStatus("sending");
    const params = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };
    emailjs
      .send(EMAILJS.notify.service, EMAILJS.notify.template, params, EMAILJS.publicKey)
      .then(() => {
        emailjs
          .send(EMAILJS.reply.service, EMAILJS.reply.template, params, EMAILJS.publicKey)
          .catch(() => {});
        setForm(empty);
        setStatus("sent");
      })
      .catch(() => setStatus("error"));
  };

  return (
    <section id="contact" className="contact">
      <div className="contact-copy">
        <div className="contact-signal" aria-hidden="true">
          <span />
          <span />
          <span />
          <i />
        </div>
        <p className="contact-label">Contact</p>
        <h2 className="contact-title">Open a channel</h2>
        <p className="contact-intro">
          Have a project, an idea or a question about AI and the web? Send a transmission and I will
          reply as soon as I can. I am open to freelance work.
        </p>
        <ul className="contact-channels">
          {channels.map((channel) => (
            <li key={channel.label}>
              <a
                href={channel.href}
                {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span>{channel.label}</span>
                <strong>{channel.value}</strong>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <form className="terminal" onSubmit={submit}>
        <div className="terminal-bar">
          <span className="terminal-dot" aria-hidden="true" />
          <span>transmit@nanoverse</span>
          <span className="terminal-state" data-status={status}>
            {status === "idle" ? "ready" : status}
          </span>
        </div>

        <div className="terminal-body">
          <p className="terminal-log">&gt; secure channel v1.0 online</p>
          <p className="terminal-log">&gt; receiver: muhammad baarrun</p>
          <p className="terminal-log">&gt; compose your message below</p>

          {fields.map((field) => (
            <label key={field.name} className={`terminal-row ${field.type === "textarea" ? "is-area" : ""}`}>
              <span className="terminal-prompt">{field.name} &rsaquo;</span>
              {field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  value={form[field.name]}
                  onChange={handle}
                  rows={5}
                  required
                  maxLength={2000}
                  spellCheck="true"
                />
              ) : (
                <input
                  name={field.name}
                  type={field.type}
                  value={form[field.name]}
                  onChange={handle}
                  autoComplete={field.autoComplete}
                  required
                  maxLength={160}
                />
              )}
            </label>
          ))}

          <input
            className="terminal-trap"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={handle}
            aria-hidden="true"
          />

          <div className="terminal-actions">
            <button type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Transmitting" : "Transmit"}
            </button>
            <p className="terminal-status" data-status={status} role="status" aria-live="polite">
              {messages[status]}
              <span className="terminal-caret" aria-hidden="true" />
            </p>
          </div>
        </div>
      </form>
    </section>
  );
}