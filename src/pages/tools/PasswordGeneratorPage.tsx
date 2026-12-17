import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { ToolLayout } from '../../components/ToolLayout';
import {
  generateSecurePassword,
  type PasswordOptions,
  type PasswordResult,
} from '../../utils/passwordGenerator';

const DEFAULT_OPTIONS: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
};

export default function PasswordGeneratorPage() {
  const { t } = useI18n();
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [result, setResult] = useState<PasswordResult>(() =>
    generateSecurePassword(DEFAULT_OPTIONS)
  );
  const [history, setHistory] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const regenerate = useCallback((nextOpts: PasswordOptions, pushHistory = true) => {
    const generated = generateSecurePassword(nextOpts);
    setResult(generated);
    if (pushHistory && generated.password) {
      setHistory((prev) => [generated.password, ...prev].slice(0, 5));
    }
  }, []);

  useEffect(() => {
    regenerate(options, false);
  }, [options, regenerate]);

  if (!t) return null;
  const ui = t.tools['password-generator'].ui;

  const hasAnyPool =
    options.uppercase || options.lowercase || options.numbers || options.symbols;

  const handleCopy = async (val: string, key: string) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const strengthMeta = {
    weak: {
      label: ui.strengthWeak,
      barClass: 'w-1/4 bg-red-500',
      textClass: 'text-red-600 dark:text-red-400',
    },
    fair: {
      label: ui.strengthFair,
      barClass: 'w-2/4 bg-amber-500',
      textClass: 'text-amber-600 dark:text-amber-400',
    },
    good: {
      label: ui.strengthGood,
      barClass: 'w-3/4 bg-blue-600',
      textClass: 'text-blue-600 dark:text-blue-400',
    },
    strong: {
      label: ui.strengthStrong,
      barClass: 'w-full bg-emerald-600',
      textClass: 'text-emerald-600 dark:text-emerald-400',
    },
  }[result.strength];

  return (
    <ToolLayout toolId="password-generator">
      <div className="space-y-6">
        {/* Output Display */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{ui.generatedLabel}</span>
            <span className="tabular-nums font-medium">
              {ui.entropyLabel}: {result.entropyBits} {ui.bitsUnit}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div
              dir="ltr"
              data-testid="generated-password"
              className="flex-1 min-h-[54px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center font-mono text-base sm:text-lg font-semibold text-slate-900 dark:text-white overflow-x-auto select-all"
            >
              {hasAnyPool ? result.password : '—'}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!result.password}
                onClick={() => handleCopy(result.password, 'main')}
                className="min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedKey === 'main' ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{t.toolCommon.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{t.toolCommon.copy}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!hasAnyPool}
                onClick={() => regenerate(options, true)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-800 dark:text-slate-200 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{ui.generateButton}</span>
              </button>
            </div>
          </div>

          {/* Strength Bar + Text Label */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-400">{ui.strengthLabel}</span>
              <span className={`inline-flex items-center gap-1.5 ${strengthMeta.textClass}`}>
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{strengthMeta.label}</span>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${strengthMeta.barClass}`}
              />
            </div>
          </div>
        </div>

        {!hasAnyPool && (
          <p
            role="alert"
            className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
          >
            {ui.noCharsetWarning}
          </p>
        )}

        {/* Options Controls */}
        <div className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="pw-length-range"
              className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white"
            >
              <span>{ui.lengthLabel}</span>
              <span className="font-mono text-base text-blue-600 dark:text-blue-400 tabular-nums">
                {options.length}
              </span>
            </label>
            <input
              id="pw-length-range"
              type="range"
              min={6}
              max={48}
              value={options.length}
              onChange={(e) =>
                setOptions((prev) => ({ ...prev, length: Number(e.target.value) }))
              }
              className="w-full h-11 accent-blue-600 dark:accent-blue-500 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ['uppercase', ui.uppercaseLabel],
                ['lowercase', ui.lowercaseLabel],
                ['numbers', ui.numbersLabel],
                ['symbols', ui.symbolsLabel],
                ['excludeAmbiguous', ui.excludeAmbiguousLabel],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="min-h-[48px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 flex items-center justify-between gap-3 cursor-pointer hover:border-blue-600/50 dark:hover:border-blue-500/50 transition-colors"
              >
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {label}
                </span>
                <input
                  type="checkbox"
                  checked={options[key]}
                  onChange={(e) =>
                    setOptions((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="w-5 h-5 accent-blue-600 dark:accent-blue-500 cursor-pointer shrink-0"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Session History */}
        {history.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {ui.recentHistoryTitle}
              </h2>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="min-h-[44px] px-3 rounded-lg text-xs font-medium text-slate-500 hover:text-red-600 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.toolCommon.clear}</span>
              </button>
            </div>
            <ul className="space-y-2">
              {history.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2"
                >
                  <span dir="ltr" className="font-mono text-xs sm:text-sm truncate text-slate-800 dark:text-slate-200">
                    {item}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(item, `hist-${idx}`)}
                    className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 shrink-0 cursor-pointer"
                  >
                    {copiedKey === `hist-${idx}` ? t.toolCommon.copied : t.toolCommon.copy}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
