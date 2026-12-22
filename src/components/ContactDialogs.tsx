import React, { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import type { PortfolioContent } from '../data/defaultPortfolioContent';
import { validateContactBrief } from '../utils/portfolioLogic';
import { BlockText, CrossClose } from './BlockGlyphs';

interface EmailDialogProps {
  open: boolean;
  contact: PortfolioContent['contact'];
  fullName: string;
  onClose: () => void;
}

export const EmailDialog: React.FC<EmailDialogProps> = ({
  open,
  contact,
  fullName,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'message', string>>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactBrief(name, email, message);
    setErrors(result.errors);
    if (!result.valid) return;
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Send a message to ${fullName}`}
    >
      <div className="relative w-full max-w-xl border-2 border-[#0A0A0A] bg-[#E3E3E3] text-[#0A0A0A] gc-content-enter">
        <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] bg-[#1592FF] px-6 py-4">
          <BlockText lines={['SAY HELLO']} height={24} color="#0A0A0A" ariaLabel="Say hello" />
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close contact dialog"
            className="flex h-10 w-10 items-center justify-center border-2 border-[#0A0A0A] bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF1FCB]"
          >
            <CrossClose className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-2 border-[#0A0A0A] bg-white p-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#0A0A0A] min-w-0">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{contact.email}</span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-9 items-center gap-1.5 bg-[#0A0A0A] px-3.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#FF1FCB] hover:text-[#0A0A0A] whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {submitted ? (
            <div className="border-2 border-[#0A0A0A] bg-[#00A63C] p-6 text-[#0A0A0A]">
              <h3 className="mb-2 text-2xl font-black tracking-tight">Draft ready.</h3>
              <p className="mb-5 text-sm font-semibold leading-relaxed">
                Thanks, {name}. Your brief is saved here as a draft — open it in your mail client
                or copy the address above to send directly.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${contact.email}?subject=${encodeURIComponent(
                    `Project inquiry from ${name}`
                  )}&body=${encodeURIComponent(`${message}\n\n— ${name} (${email})`)}`}
                  className="inline-flex h-11 items-center bg-[#0A0A0A] px-5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#0A0A0A]"
                >
                  Open Mail App
                </a>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="h-11 border-2 border-[#0A0A0A] bg-white px-5 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] hover:bg-[#E3E3E3]"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="gc-contact-name"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider"
                >
                  Name
                </label>
                <input
                  id="gc-contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name or studio"
                  className="w-full border-2 border-[#0A0A0A] bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#1592FF]"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-bold text-[#B91C1C]">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gc-contact-email"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider"
                >
                  Email
                </label>
                <input
                  id="gc-contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="w-full border-2 border-[#0A0A0A] bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#1592FF]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-bold text-[#B91C1C]">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gc-contact-message"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider"
                >
                  Brief / Message
                </label>
                <textarea
                  id="gc-contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the project, timeline, or idea..."
                  className="w-full resize-none border-2 border-[#0A0A0A] bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#1592FF]"
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-bold text-[#B91C1C]">{errors.message}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="h-11 border-2 border-[#0A0A0A] bg-white px-5 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-[#A9ACB4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 border-2 border-[#0A0A0A] bg-[#0A0A0A] px-6 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#FF1FCB] hover:text-[#0A0A0A]"
                >
                  Prepare Email
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface LegalDialogProps {
  open: boolean;
  contact: PortfolioContent['contact'];
  onClose: () => void;
}

export const LegalDialog: React.FC<LegalDialogProps> = ({ open, contact, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={contact.legalTitle}
    >
      <div className="relative w-full max-w-lg border-2 border-[#0A0A0A] bg-[#FAFAFA] text-[#0A0A0A] gc-content-enter">
        <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] bg-[#0A0A0A] px-6 py-4 text-white">
          <h2 className="text-sm font-extrabold uppercase tracking-wider">
            {contact.legalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal notice"
            className="flex h-9 w-9 items-center justify-center bg-white text-[#0A0A0A] transition-colors hover:bg-[#FF1FCB]"
          >
            <CrossClose className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4 p-6 text-sm leading-relaxed text-[#1A1A1A]">
          {contact.legalSections.map((sec, idx) => (
            <div key={idx}>
              <h3 className="mb-1 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A]">
                {sec.heading}
              </h3>
              <p>{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
