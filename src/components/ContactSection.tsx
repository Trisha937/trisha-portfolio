import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { toast } from 'sonner';
import { RESUME_DATA } from '../data/resume';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { SpotlightCard } from './SpotlightCard';
import { DecryptedText } from './ui/DecryptedText';
import { MagneticButton } from './ui/MagneticButton';

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const copyValue = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${field === 'email' ? 'Email' : 'Phone number'} copied to clipboard!`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error('Clipboard permission denied.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${senderEmail}\n\nMessage:\n${message}`,
    );
    window.location.href = `mailto:${RESUME_DATA.email}?subject=${subject}&body=${body}`;
    setSent(true);
    toast.success('Opening your email client...');
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
            <DecryptedText text="06 / Connect" />
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
            Let&apos;s Build Something Impactful
          </h2>
        </div>

        {/* Live availability beacon */}
        <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-emerald-400/35 bg-emerald-950/60 px-4 py-2 text-xs font-semibold text-emerald-200">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          Open for Internships &amp; AI Collaborations
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-5"
        >
          <SpotlightCard className="h-full p-6 sm:p-7">
            <p className="text-sm leading-relaxed text-slate-200">
              Interested in collaborating on Generative AI, RAG pipelines, or full-stack web
              products? Reach out directly via email, phone, or social links.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-4 py-3 transition-colors hover:border-emerald-400/40">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-emerald-300" />
                  <span className="text-sm font-medium text-white">{RESUME_DATA.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(RESUME_DATA.email, 'email')}
                  className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-emerald-300"
                  aria-label="Copy email address"
                >
                  {copiedField === 'email' ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-4 py-3 transition-colors hover:border-emerald-400/40">
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-emerald-300" />
                  <span className="text-sm font-medium text-white">{RESUME_DATA.phone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(RESUME_DATA.phone, 'phone')}
                  className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-emerald-300"
                  aria-label="Copy phone number"
                >
                  {copiedField === 'phone' ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
                <MapPin className="h-4 w-4 text-emerald-300" />
                <span className="text-sm font-medium text-white">{RESUME_DATA.location}</span>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <a
                href={RESUME_DATA.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 py-3 text-sm font-semibold text-white transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/15"
              >
                <GithubIcon className="h-4 w-4" />
                GitHub
              </a>
              <a
                href={RESUME_DATA.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 py-3 text-sm font-semibold text-white transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/15"
              >
                <LinkedinIcon className="h-4 w-4" />
                LinkedIn
              </a>
            </div>
          </SpotlightCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-7"
        >
          <SpotlightCard className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Sharma"
                    className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-400 outline-none transition-colors focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                    Your Email
                  </label>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-400 outline-none transition-colors focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-200">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project, internship, or collaboration idea..."
                  className="w-full resize-none rounded-xl border border-white/15 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-400 outline-none transition-colors focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium text-slate-300">
                  {sent ? 'Opening your email client...' : 'Direct mailto dispatch'}
                </span>
                <MagneticButton>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 px-6 py-3 text-sm font-bold text-slate-950 transition-transform hover:scale-[1.02]"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                </MagneticButton>
              </div>
            </form>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
