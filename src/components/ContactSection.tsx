import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  buildMailtoHref,
  getSafeExternalUrl,
  isConfiguredValue,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../utils/portfolioFilters';
import { useScrollReveal } from '../hooks/useScrollReveal';

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'sent' }
  | { status: 'needs-config'; values: ContactFormValues }
  | { status: 'error'; message: string };

export function ContactSection() {
  const { data } = usePortfolio();
  const contact = data.contact;
  const { ref, isVisible } = useScrollReveal<HTMLElement>(0.1);
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const hasEmail = isConfiguredValue(contact.email);
  const safeGithub = getSafeExternalUrl(contact.githubUrl);
  const safeLinkedin = getSafeExternalUrl(contact.linkedinUrl);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitState.status !== 'idle') {
      setSubmitState({ status: 'idle' });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    if (contact.formEndpoint.trim()) {
      setSubmitState({ status: 'submitting' });
      try {
        const response = await fetch(contact.formEndpoint.trim(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(values),
        });
        if (!response.ok) {
          throw new Error('The messaging service rejected the request.');
        }
        setSubmitState({ status: 'sent' });
        setValues(INITIAL_VALUES);
      } catch {
        setSubmitState({
          status: 'error',
          message:
            'Could not deliver the message via the configured endpoint. Please try again or reach out directly.',
        });
      }
      return;
    }

    setSubmitState({ status: 'needs-config', values: { ...values } });
  };

  const preparedMailto =
    submitState.status === 'needs-config'
      ? buildMailtoHref(contact.email, submitState.values)
      : null;

  return (
    <section
      id="contact"
      ref={ref}
      className={`border-t border-[#F5F0E8]/[0.08] bg-[#0D0D10] py-24 md:py-32 reveal ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              09. Get In Touch
            </p>
            <h2
              className="font-serif text-4xl md:text-5xl font-medium tracking-[-0.02em] text-[#F5F0E8] leading-[1.1] mb-6"
              style={{ textWrap: 'balance' }}
            >
              {contact.heading}
            </h2>
            <p className="text-[15px] leading-[1.7] text-[#C9C2B6] max-w-[42ch] mb-10">
              {contact.intro}
            </p>

            <div className="divide-y divide-[#F5F0E8]/[0.09] border-y border-[#F5F0E8]/[0.09]">
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[12px] text-[#9C9486] mb-1 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#D4B47C]" aria-hidden="true" />
                    <span>Email</span>
                  </p>
                  {hasEmail ? (
                    <a
                      href={`mailto:${contact.email}`}
                      className="block truncate text-[15px] font-medium text-[#F5F0E8] hover:text-[#D4B47C] transition-colors"
                    >
                      {contact.email}
                    </a>
                  ) : (
                    <p className="text-[15px] text-[#C9C2B6]">{contact.email}</p>
                  )}
                </div>
                {hasEmail && (
                  <button
                    type="button"
                    onClick={() => handleCopy('email', contact.email)}
                    aria-label="Copy email address"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#F5F0E8]/15 bg-[#111115] text-[#C9C2B6] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer"
                  >
                    {copiedKey === 'email' ? (
                      <Check className="h-4 w-4 text-[#D4B47C]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>

              {contact.phone && contact.phone.trim() && (
                <div className="py-5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#9C9486] mb-1 flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#D4B47C]" aria-hidden="true" />
                      <span>Phone</span>
                    </p>
                    <a
                      href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                      className="block text-[15px] font-medium text-[#F5F0E8] hover:text-[#D4B47C] transition-colors tabular-nums"
                    >
                      {contact.phone}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', contact.phone ?? '')}
                    aria-label="Copy phone number"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#F5F0E8]/15 bg-[#111115] text-[#C9C2B6] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer"
                  >
                    {copiedKey === 'phone' ? (
                      <Check className="h-4 w-4 text-[#D4B47C]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              )}

              <div className="py-5 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[12px] text-[#9C9486] mb-1 flex items-center gap-1.5">
                    <Linkedin className="h-3.5 w-3.5 text-[#D4B47C]" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </p>
                  {safeLinkedin ? (
                    <p className="text-[15px] font-medium text-[#F5F0E8]">
                      {data.profile.name}
                    </p>
                  ) : (
                    <p className="text-[15px] text-[#C9C2B6]">
                      LinkedIn profile link coming soon.
                    </p>
                  )}
                </div>
                {safeLinkedin && (
                  <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-sm border border-[#D4B47C]/45 bg-[#111115] px-4 py-2 text-[12.5px] font-medium text-[#D4B47C] hover:border-[#D4B47C] hover:bg-[#D4B47C] hover:text-[#0A0A0C] transition-colors whitespace-nowrap"
                  >
                    <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Connect on LinkedIn</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="py-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[12px] text-[#9C9486] mb-1 flex items-center gap-1.5">
                    <Github className="h-3.5 w-3.5 text-[#D4B47C]" aria-hidden="true" />
                    <span>GitHub</span>
                  </p>
                  {safeGithub ? (
                    <a
                      href={safeGithub}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#F5F0E8] hover:text-[#D4B47C] transition-colors break-all"
                    >
                      <span>{safeGithub.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="text-[15px] text-[#C9C2B6]">{contact.githubUrl}</p>
                  )}
                </div>
                {safeGithub && (
                  <button
                    type="button"
                    onClick={() => handleCopy('github', safeGithub)}
                    aria-label="Copy GitHub profile URL"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#F5F0E8]/15 bg-[#111115] text-[#C9C2B6] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer"
                  >
                    {copiedKey === 'github' ? (
                      <Check className="h-4 w-4 text-[#D4B47C]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-sm bg-[#111115] hairline-border p-7 sm:p-9 md:p-10 space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[12.5px] font-medium text-[#C9C2B6] mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="w-full rounded-sm border border-[#F5F0E8]/15 bg-[#0A0A0C] px-4 py-3 text-[14.5px] text-[#F5F0E8] placeholder:text-[#9C9486]/60 focus:border-[#D4B47C] focus:outline-none transition-colors"
                  />
                  {errors.name && (
                    <p id="contact-name-error" role="alert" className="mt-1.5 text-[12.5px] text-[#E5A09B]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[12.5px] font-medium text-[#C9C2B6] mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="w-full rounded-sm border border-[#F5F0E8]/15 bg-[#0A0A0C] px-4 py-3 text-[14.5px] text-[#F5F0E8] placeholder:text-[#9C9486]/60 focus:border-[#D4B47C] focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <p id="contact-email-error" role="alert" className="mt-1.5 text-[12.5px] text-[#E5A09B]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-[12.5px] font-medium text-[#C9C2B6] mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={values.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="Opportunity, collaboration, or inquiry"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className="w-full rounded-sm border border-[#F5F0E8]/15 bg-[#0A0A0C] px-4 py-3 text-[14.5px] text-[#F5F0E8] placeholder:text-[#9C9486]/60 focus:border-[#D4B47C] focus:outline-none transition-colors"
                />
                {errors.subject && (
                  <p id="contact-subject-error" role="alert" className="mt-1.5 text-[12.5px] text-[#E5A09B]">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[12.5px] font-medium text-[#C9C2B6] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Write your message here..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full resize-y rounded-sm border border-[#F5F0E8]/15 bg-[#0A0A0C] px-4 py-3 text-[14.5px] text-[#F5F0E8] placeholder:text-[#9C9486]/60 focus:border-[#D4B47C] focus:outline-none transition-colors"
                />
                {errors.message && (
                  <p id="contact-message-error" role="alert" className="mt-1.5 text-[12.5px] text-[#E5A09B]">
                    {errors.message}
                  </p>
                )}
              </div>

              {submitState.status === 'sent' && (
                <div
                  role="status"
                  className="rounded-sm border border-[#D4B47C]/45 bg-[#D4B47C]/10 p-4 text-[13.5px] text-[#F5F0E8]"
                >
                  Thank you — your message was submitted through the configured endpoint.
                </div>
              )}

              {submitState.status === 'error' && (
                <div
                  role="alert"
                  className="rounded-sm border border-[#E5A09B]/45 bg-[#E5A09B]/10 p-4 text-[13.5px] text-[#F5F0E8]"
                >
                  {submitState.message}
                </div>
              )}

              {submitState.status === 'needs-config' && (
                <div
                  role="status"
                  className="rounded-sm border border-[#D4B47C]/35 bg-[#0A0A0C] p-5 space-y-3 text-[13.5px] text-[#C9C2B6]"
                >
                  <p className="font-medium text-[#F5F0E8]">
                    Your message passed validation, and no delivery endpoint is connected yet.
                  </p>
                  <p className="leading-relaxed text-[13px] text-[#9C9486]">
                    Use your email app or copy the draft below to reach out directly.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {preparedMailto && (
                      <a
                        href={preparedMailto}
                        className="inline-flex items-center gap-2 rounded-sm bg-[#D4B47C] px-4 py-2 text-[12.5px] font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open in Mail App</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'draft',
                          `Subject: ${submitState.values.subject}\nFrom: ${submitState.values.name} <${submitState.values.email}>\n\n${submitState.values.message}`
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-sm border border-[#F5F0E8]/20 bg-[#111115] px-4 py-2 text-[12.5px] text-[#F5F0E8] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer"
                    >
                      {copiedKey === 'draft' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#D4B47C]" aria-hidden="true" />
                          <span>Copied Message Draft</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Message Draft</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitState.status === 'submitting'}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#D4B47C] px-7 py-3.5 text-[13px] font-semibold tracking-[0.02em] text-[#0A0A0C] hover:bg-[#E5CCA0] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {submitState.status === 'submitting' ? 'Sending...' : 'Send Message'}
                  </span>
                </button>
                <p className="text-[12px] text-[#9C9486]">
                  All fields are validated before submission.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
