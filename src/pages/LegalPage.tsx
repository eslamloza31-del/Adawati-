import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG, type LegalSlug } from '../config/site';
import { buildLocalizedPath } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { useConsent } from '../context/ConsentContext';
import { applySeoMetadata } from '../utils/seo';
import { CONTACT_LIMITS, validateContactInput } from '../utils/formatters';

export default function LegalPage({ pageSlug }: { pageSlug: LegalSlug }) {
  const { lang, dir, t } = useI18n();
  const { openPreferences } = useConsent();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const page = t ? t.legal[pageSlug] : null;

  useEffect(() => {
    if (!t || !page) return;
    const schemaType =
      pageSlug === 'about'
        ? 'AboutPage'
        : pageSlug === 'contact'
        ? 'ContactPage'
        : 'WebPage';
    applySeoMetadata({
      lang,
      subPath: pageSlug,
      title: page.seoTitle,
      description: page.seoDescription,
      siteName: t.meta.ogSiteName,
      schemaType,
      breadcrumbs: [
        { name: t.toolCommon.breadcrumbHome, urlPath: buildLocalizedPath(lang, '') },
        { name: page.title, urlPath: buildLocalizedPath(lang, pageSlug) },
      ],
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [lang, t, page, pageSlug]);

  if (!t || !page) return null;

  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const getValidationMessage = (errorType?: string): string => {
    if (errorType === 'email') return t.contactForm.errorEmail;
    if (errorType === 'tooShort') return t.contactForm.errorTooShort;
    if (errorType === 'tooLong') return t.contactForm.errorTooLong;
    return t.contactForm.errorRequired;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const check = validateContactInput({ name, email, subject, message });
    if (!check.ok) {
      setErrorMsg(getValidationMessage(check.errorType));
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          lang,
        }),
      });

      const payload = (await res.json().catch(() => null)) as
        | { ok?: boolean; code?: string; errorType?: string }
        | null;

      if (res.ok && payload?.ok === true) {
        setSubmitted(true);
        setErrorMsg(null);
        return;
      }

      if (res.status === 400 || payload?.code === 'INVALID_INPUT') {
        setErrorMsg(getValidationMessage(payload?.errorType));
        return;
      }

      if (res.status === 413 || payload?.code === 'PAYLOAD_TOO_LARGE') {
        setErrorMsg(t.contactForm.errorTooLong);
        return;
      }

      if (res.status === 429 || payload?.code === 'RATE_LIMITED') {
        setErrorMsg(t.contactForm.errorRateLimit);
        return;
      }

      if (res.status === 503 || payload?.code === 'SERVICE_UNAVAILABLE') {
        setErrorMsg(t.contactForm.errorUnavailable);
        return;
      }

      setErrorMsg(t.contactForm.errorSendFailed);
    } catch {
      setErrorMsg(t.contactForm.errorSendFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <Link
        to={buildLocalizedPath(lang, '')}
        className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
      >
        <BackArrow className="w-4 h-4" aria-hidden="true" />
        <span>{t.toolCommon.backToTools}</span>
      </Link>

      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-6 sm:p-10 space-y-6">
        <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {page.lastUpdated}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {page.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {page.intro}
          </p>
        </header>

        <div className="space-y-6">
          {page.sections.map((section, idx) => {
            const adsSettingsUrl = 'https://adssettings.google.com/';
            const parts = section.body.split(adsSettingsUrl);
            return (
              <section key={idx} className="space-y-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {section.heading}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {parts.map((part, pIdx) => (
                    <React.Fragment key={pIdx}>
                      {part}
                      {pIdx < parts.length - 1 && (
                        <a
                          href={adsSettingsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="ltr"
                          className="text-blue-600 dark:text-blue-400 underline hover:text-blue-700 dark:hover:text-blue-300 break-all"
                        >
                          {adsSettingsUrl}
                        </a>
                      )}
                    </React.Fragment>
                  ))}
                </p>
              </section>
            );
          })}
        </div>

        {pageSlug === 'cookies' && (
          <div className="pt-2">
            <button
              type="button"
              onClick={openPreferences}
              className="min-h-[44px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.cookiesBanner.customize}
            </button>
          </div>
        )}
      </article>

      {pageSlug === 'contact' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {t.contactForm.title}
            </h2>
            <a
              href={`mailto:${SITE_CONFIG.brand.contactEmail}`}
              className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>
                {t.contactForm.directEmailLabel}: {SITE_CONFIG.brand.contactEmail}
              </span>
            </a>
          </div>

          {submitted ? (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {t.contactForm.successTitle}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {t.contactForm.successDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setSubject('');
                  setMessage('');
                }}
                className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {t.contactForm.sendAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                >
                  {errorMsg}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.contactForm.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={CONTACT_LIMITS.nameMax}
                    disabled={submitting}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contactForm.namePlaceholder}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.contactForm.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={CONTACT_LIMITS.emailMax}
                    disabled={submitting}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contactForm.emailPlaceholder}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.contactForm.subjectLabel}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={CONTACT_LIMITS.subjectMax}
                  disabled={submitting}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t.contactForm.subjectPlaceholder}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.contactForm.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={CONTACT_LIMITS.messageMax}
                  disabled={submitting}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contactForm.messagePlaceholder}
                  className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {submitting ? t.contactForm.submittingButton : t.contactForm.submitButton}
                </span>
              </button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
