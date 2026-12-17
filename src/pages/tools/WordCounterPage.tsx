import { useMemo, useState } from 'react';
import { Check, Copy, FileText, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { ToolLayout } from '../../components/ToolLayout';
import { analyzeText } from '../../utils/wordCounter';

export default function WordCounterPage() {
  const { t } = useI18n();
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeText(text), [text]);

  if (!t) return null;
  const ui = t.tools['word-counter'].ui;

  const formatDuration = (seconds: number) => {
    if (seconds <= 0) return `0 ${ui.secondsUnit}`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs} ${ui.secondsUnit}`;
    return secs > 0
      ? `${mins} ${ui.minutesUnit} ${secs} ${ui.secondsUnit}`
      : `${mins} ${ui.minutesUnit}`;
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const metrics = [
    { id: 'words', label: ui.wordsLabel, value: stats.words, highlight: true },
    { id: 'chars', label: ui.charactersLabel, value: stats.characters },
    { id: 'charsNoSpaces', label: ui.charsNoSpacesLabel, value: stats.charactersNoSpaces },
    { id: 'sentences', label: ui.sentencesLabel, value: stats.sentences },
    { id: 'paragraphs', label: ui.paragraphsLabel, value: stats.paragraphs },
    { id: 'lines', label: ui.linesLabel, value: stats.lines },
    {
      id: 'readingTime',
      label: ui.readingTimeLabel,
      value: formatDuration(stats.readingTimeSeconds),
    },
    {
      id: 'speakingTime',
      label: ui.speakingTimeLabel,
      value: formatDuration(stats.speakingTimeSeconds),
    },
  ];

  return (
    <ToolLayout toolId="word-counter">
      <div className="space-y-6">
        {/* Top Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {metrics.map((m) => (
            <div
              key={m.id}
              data-testid={`metric-${m.id}`}
              className={`rounded-xl border p-4 ${
                m.highlight
                  ? 'border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50'
              }`}
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
              <p
                className={`text-xl sm:text-2xl font-extrabold tabular-nums mt-1 ${
                  typeof m.value === 'number' ? 'font-mono ' : ''
                }${
                  m.highlight
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {m.value}
              </p>
            </div>
          ))}
        </div>

        {/* Text Editor Area */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="word-counter-textarea"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              {ui.inputLabel}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setText(ui.sampleText)}
                className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{ui.pasteSample}</span>
              </button>
              <button
                type="button"
                disabled={!text}
                onClick={handleCopy}
                className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>{t.toolCommon.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.toolCommon.copy}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={!text}
                onClick={() => setText('')}
                className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-red-600 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.toolCommon.clear}</span>
              </button>
            </div>
          </div>

          <textarea
            id="word-counter-textarea"
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={ui.inputPlaceholder}
            className="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed"
          />
        </div>

        {/* Top Keywords */}
        {stats.topKeywords.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {ui.topKeywordsTitle}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {stats.topKeywords.map((kw) => (
                <div
                  key={kw.word}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {kw.word}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    <span className="font-mono tabular-nums">{kw.count}</span> {ui.occurrencesLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
