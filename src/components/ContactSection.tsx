import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ExternalLink, Send, Copy, Check } from "lucide-react";

const EMAIL = "thirshathmorais@gmail.com";

const ContactSection = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [prompted, setPrompted] = useState(false);
  const [copied, setCopied] = useState(false);

  const buildEmailLinks = () => {
    const subject = `Portfolio Contact from ${form.name.trim() || "Visitor"}`;
    const body = `${form.message.trim()}\n\nFrom: ${form.name.trim()}${
      form.email.trim() ? ` (${form.email.trim()})` : ""
    }`;

    const mailtoUrl = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      EMAIL
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    return { mailtoUrl, gmailUrl };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { mailtoUrl } = buildEmailLinks();
    setPrompted(true);

    // Trigger native mail client prompt reliably without popup blockers or blank tabs
    const link = document.createElement("a");
    link.href = mailtoUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const { mailtoUrl, gmailUrl } = buildEmailLinks();

  return (
    <section id="contact" className="section-padding">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-2">
            Get In <span className="text-gradient">Touch</span>
          </h2>
          <div className="w-16 h-1 bg-primary rounded mb-4" />
          <p className="text-muted-foreground text-sm sm:text-base mb-6">
            Have an XR project, 3D visualization, or game collaboration in mind? Send a message below to open a pre-filled email draft directly to{" "}
            <a
              href={`mailto:${EMAIL}`}
              className="font-medium text-primary hover:underline"
            >
              {EMAIL}
            </a>
            .
          </p>
        </motion.div>

        {/* Quick Direct Email Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3"
        >
          <a
            href={`mailto:${EMAIL}`}
            className="inline-flex items-center gap-2.5 text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Mail className="h-4 w-4" />
            </span>
            <span>{EMAIL}</span>
          </a>
          <div className="flex items-center gap-2">
            <a
              href={mailtoUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <Mail className="h-3.5 w-3.5" />
              Email Me
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <label htmlFor="contact-name" className="text-sm text-muted-foreground mb-2 block">
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-background/80 dark:bg-secondary/70 rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground border border-border focus:border-primary focus:outline-none transition-colors"
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="text-sm text-muted-foreground mb-2 block">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-background/80 dark:bg-secondary/70 rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground border border-border focus:border-primary focus:outline-none transition-colors"
              placeholder="you@email.com"
            />
          </div>
          <div>
            <label htmlFor="contact-message" className="text-sm text-muted-foreground mb-2 block">
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full bg-background/80 dark:bg-secondary/70 rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground border border-border focus:border-primary focus:outline-none transition-colors resize-none"
              placeholder="Tell me about your project..."
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity glow-orange inline-flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Compose Email to Thirshath
          </button>

          {prompted && (
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-xs sm:text-sm text-foreground flex flex-wrap items-center justify-between gap-3">
              <span>
                Email app prompted! If it didn&apos;t open automatically, compose directly in Gmail:
              </span>
              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
              >
                Open in Gmail <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </motion.form>

        {/* Social Links */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex justify-center gap-6 mt-10"
        >
          <a
            href="https://www.artstation.com/ghost1020032"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm"
          >
            <ExternalLink className="w-4 h-4" /> ArtStation
          </a>
          <a
            href="https://www.linkedin.com/in/thirshath-morais-903926230"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm"
          >
            <ExternalLink className="w-4 h-4" /> LinkedIn
          </a>
          <a
            href={`mailto:${EMAIL}`}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm"
          >
            <Mail className="w-4 h-4" /> Email
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
