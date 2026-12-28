import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ExternalLink, Copy, Check } from "lucide-react";

const EMAIL = "mthirshath@gmail.com";
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
  EMAIL
)}&su=${encodeURIComponent("Portfolio Inquiry")}`;

const ContactSection = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="section-padding">
      <div className="max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-2xl px-8 py-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-2">
            Get In <span className="text-gradient">Touch</span>
          </h2>
          <div className="w-16 h-1 bg-primary rounded mx-auto mb-6" />

          <p className="text-muted-foreground text-base md:text-lg max-w-md mx-auto mb-8">
            Have an XR project, 3D visualization, or game collaboration in mind? Let&apos;s connect.
          </p>

          <a
            href={GMAIL_COMPOSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 transition-opacity glow-orange"
          >
            <Mail className="w-5 h-5" />
            Email Me
          </a>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>{EMAIL}</span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy email address"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs hover:bg-secondary hover:text-foreground transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Social Links */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex justify-center gap-6 mt-8"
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
            href={GMAIL_COMPOSE_URL}
            target="_blank"
            rel="noopener noreferrer"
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
