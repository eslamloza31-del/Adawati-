import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Inbox,
  Mail,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useI18n } from '../../i18n/I18nContext';
import { ToolLayout } from '../../components/ToolLayout';
import {
  buildSafeEmailSrcDoc,
  createTempMailbox,
  fetchMessageDetail,
  fetchMessages,
  MailTmRateLimitError,
  MailTmSessionExpiredError,
  type MailTmAccount,
  type MailTmMessageDetail,
  type MailTmMessageSummary,
} from '../../utils/mailTmClient';

export default function TempMailPage() {
  const { lang, dir, t } = useI18n();
  const [account, setAccount] = useState<MailTmAccount | null>(null);
  const [messages, setMessages] = useState<MailTmMessageSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<MailTmMessageDetail | null>(null);
  const [viewMode, setViewMode] = useState<'html' | 'text'>('html');
  const [isCreating, setIsCreating] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [errorType, setErrorType] = useState<'rate' | 'network' | null>(null);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(10);

  const accountRef = useRef<MailTmAccount | null>(null);
  accountRef.current = account;
  const pollingRef = useRef(false);

  const initMailbox = useCallback(async () => {
    setIsCreating(true);
    setErrorType(null);
    setSelectedId(null);
    setSelectedDetail(null);

    try {
      const created = await createTempMailbox();
      setAccount(created);
      setMessages([]);
      setCountdown(10);
    } catch (err) {
      if (err instanceof MailTmRateLimitError) {
        setErrorType('rate');
      } else {
        setErrorType('network');
      }
    } finally {
      setIsCreating(false);
    }
  }, []);

  const loadInbox = useCallback(
    async (token: string) => {
      if (pollingRef.current) return;
      pollingRef.current = true;
      setIsRefreshing(true);
      try {
        const list = await fetchMessages(token);
        setMessages(list);
        setErrorType(null);
      } catch (err) {
        if (err instanceof MailTmSessionExpiredError) {
          await initMailbox();
          return;
        }
        if (err instanceof MailTmRateLimitError) {
          setErrorType('rate');
        } else {
          setErrorType('network');
        }
      } finally {
        pollingRef.current = false;
        setIsRefreshing(false);
        setCountdown(10);
      }
    },
    [initMailbox]
  );

  useEffect(() => {
    void initMailbox();
  }, [initMailbox]);

  // 10-second auto-refresh countdown & polling
  useEffect(() => {
    if (!account) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          const active = accountRef.current;
          if (active) {
            void loadInbox(active.token);
          }
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [account, loadInbox]);

  const handleOpenMessage = async (msgId: string) => {
    if (!account) return;
    setSelectedId(msgId);
    setIsLoadingDetail(true);
    try {
      const detail = await fetchMessageDetail(account.token, msgId);
      setSelectedDetail(detail);
      setViewMode(detail.html && detail.html.length > 0 ? 'html' : 'text');
      setErrorType(null);
    } catch (err) {
      if (err instanceof MailTmSessionExpiredError) {
        await initMailbox();
        return;
      }
      if (err instanceof MailTmRateLimitError) {
        setErrorType('rate');
      } else {
        setErrorType('network');
      }
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleCopyAddress = async () => {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  if (!t) return null;
  const ui = t.tools['temp-mail'].ui;
  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <ToolLayout toolId="temp-mail">
      <div className="space-y-6">
        {/* Address Header Box */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{ui.addressLabel}</span>
            {account && (
              <span className="tabular-nums">
                {ui.domainLabel}: {account.domain} · {ui.nextRefreshIn} {countdown}
                {ui.seconds}
              </span>
            )}
          </div>

          {isCreating ? (
            <div className="min-h-[52px] rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse flex items-center px-4 text-sm text-slate-600 dark:text-slate-300">
              {ui.creatingAccount}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div
                dir="ltr"
                data-testid="temp-mail-address"
                className="flex-1 min-h-[52px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-white overflow-x-auto select-all"
              >
                {account ? account.address : '—'}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!account}
                  onClick={handleCopyAddress}
                  className="min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{t.toolCommon.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>{ui.copyAddress}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!account || isRefreshing}
                  onClick={() => account && loadInbox(account.token)}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{ui.refreshNow}</span>
                </button>

                <button
                  type="button"
                  disabled={isCreating}
                  onClick={() => void initMailbox()}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{ui.newAddress}</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{ui.deleteAccountNotice}</span>
            <a
              href={SITE_CONFIG.apis.mailTmAttributionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[44px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>{ui.poweredBy}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Error Alert */}
        {errorType && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-sm text-amber-900 dark:text-amber-200">
                {errorType === 'rate' ? ui.rateLimitError : ui.networkError}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                account ? void loadInbox(account.token) : void initMailbox()
              }
              className="min-h-[44px] px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              {t.toolCommon.retry}
            </button>
          </div>
        )}

        {/* Inbox Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Messages List */}
          <div
            className={`lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden flex flex-col ${
              selectedId ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                <Inbox className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>{ui.inboxTitle}</span>
              </h2>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {messages.length}
              </span>
            </div>

            {messages.length === 0 ? (
              <div className="p-8 text-center space-y-2 flex-1 flex flex-col items-center justify-center min-h-[260px]">
                <Mail className="w-8 h-8 text-slate-300 dark:text-slate-700" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {ui.inboxEmptyTitle}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  {ui.inboxEmptyDesc}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800 overflow-y-auto max-h-[420px]">
                {messages.map((msg) => {
                  const active = msg.id === selectedId;
                  return (
                    <li key={msg.id}>
                      <button
                        type="button"
                        onClick={() => handleOpenMessage(msg.id)}
                        className={`w-full text-start p-4 min-h-[64px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-50/80 dark:bg-blue-950/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 truncate">
                            {msg.from.name || msg.from.address}
                          </span>
                          <time className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {new Date(msg.createdAt).toLocaleTimeString(lang, {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </time>
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate mt-1">
                          {msg.subject || ui.noSubject}
                        </p>
                        {msg.intro && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {msg.intro}
                          </p>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Message Reader */}
          <div
            className={`lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 min-h-[320px] flex flex-col ${
              selectedId ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {!selectedId ? (
              <div className="p-8 flex-1 flex items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
                {ui.selectMessagePrompt}
              </div>
            ) : isLoadingDetail ? (
              <div className="p-8 flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                {ui.loadingMessage}
              </div>
            ) : selectedDetail ? (
              <div className="flex flex-col h-full">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(null);
                        setSelectedDetail(null);
                      }}
                      className="lg:hidden min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 cursor-pointer"
                    >
                      <BackArrow className="w-4 h-4" aria-hidden="true" />
                      <span>{ui.backToInbox}</span>
                    </button>

                    {selectedDetail.html && selectedDetail.html.length > 0 && (
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 ms-auto">
                        <button
                          type="button"
                          onClick={() => setViewMode('html')}
                          className={`min-h-[36px] px-3 rounded-md text-xs font-medium cursor-pointer ${
                            viewMode === 'html'
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {ui.htmlViewLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('text')}
                          className={`min-h-[36px] px-3 rounded-md text-xs font-medium cursor-pointer ${
                            viewMode === 'text'
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {ui.textViewLabel}
                        </button>
                      </div>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {selectedDetail.subject || ui.noSubject}
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                    <p>
                      <span className="font-semibold">{ui.fromLabel}:</span>{' '}
                      {selectedDetail.from.name
                        ? `${selectedDetail.from.name} <${selectedDetail.from.address}>`
                        : selectedDetail.from.address}
                    </p>
                    <p>
                      <span className="font-semibold">{ui.receivedLabel}:</span>{' '}
                      {new Date(selectedDetail.createdAt).toLocaleString(lang)}
                    </p>
                  </div>
                </div>

                <div className="p-4 flex-1 overflow-auto">
                  {viewMode === 'html' &&
                  selectedDetail.html &&
                  selectedDetail.html.length > 0 ? (
                    <iframe
                      title={selectedDetail.subject || ui.noSubject}
                      sandbox=""
                      referrerPolicy="no-referrer"
                      srcDoc={buildSafeEmailSrcDoc(selectedDetail.html)}
                      className="w-full min-h-[280px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white"
                    />
                  ) : (
                    <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {selectedDetail.text || selectedDetail.intro || ''}
                    </pre>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
