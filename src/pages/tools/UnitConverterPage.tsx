import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { ToolLayout } from '../../components/ToolLayout';
import {
  convertUnit,
  formatConvertedNumber,
  UNIT_CATEGORIES,
  type UnitCategory,
} from '../../utils/unitConverter';

const CATEGORY_ORDER: UnitCategory[] = [
  'length',
  'weight',
  'temperature',
  'volume',
  'data',
  'speed',
  'area',
  'time',
];

export default function UnitConverterPage() {
  const { t } = useI18n();
  const [category, setCategory] = useState<UnitCategory>('length');
  const [rawValue, setRawValue] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<string>('km');
  const [toUnit, setToUnit] = useState<string>('mi');
  const [copied, setCopied] = useState(false);

  const units = UNIT_CATEGORIES[category];

  const handleCategoryChange = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const nextUnits = UNIT_CATEGORIES[nextCat];
    setFromUnit(nextUnits[0].id);
    setToUnit(nextUnits[1]?.id ?? nextUnits[0].id);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const conversion = useMemo(() => {
    const num = Number(rawValue);
    if (rawValue.trim() === '' || !Number.isFinite(num)) {
      return { valid: false as const, display: '—', factorText: '' };
    }
    const out = convertUnit(category, num, fromUnit, toUnit);
    const oneUnit = convertUnit(category, 1, fromUnit, toUnit);
    return {
      valid: true as const,
      display: formatConvertedNumber(out),
      factorText: `1 ${fromUnit} = ${formatConvertedNumber(oneUnit)} ${toUnit}`,
    };
  }, [category, rawValue, fromUnit, toUnit]);

  if (!t) return null;
  const ui = t.tools['unit-converter'].ui;

  const handleCopy = async () => {
    if (!conversion.valid) return;
    try {
      await navigator.clipboard.writeText(conversion.display);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <ToolLayout toolId="unit-converter">
      <div className="space-y-6">
        {/* Category Selector Tabs */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {ui.categoryLabel}
          </p>
          <div
            role="tablist"
            aria-label={ui.categoryLabel}
            className="flex flex-wrap gap-2"
          >
            {CATEGORY_ORDER.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 dark:bg-blue-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {ui.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Input + Unit Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="unit-value-input"
              className="block text-sm font-semibold text-slate-900 dark:text-white"
            >
              {ui.valueLabel}
            </label>
            <input
              id="unit-value-input"
              type="number"
              step="any"
              inputMode="decimal"
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="unit-from-select"
              className="block text-sm font-semibold text-slate-900 dark:text-white"
            >
              {ui.fromLabel}
            </label>
            <select
              id="unit-from-select"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full min-h-[48px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {ui.units[u.id] ?? u.id}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label={ui.swapLabel}
              className="min-h-[48px] min-w-[48px] w-full md:w-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="unit-to-select"
              className="block text-sm font-semibold text-slate-900 dark:text-white"
            >
              {ui.toLabel}
            </label>
            <select
              id="unit-to-select"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full min-h-[48px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {ui.units[u.id] ?? u.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result Box */}
        <div className="rounded-2xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
              {ui.resultLabel}
            </p>
            {conversion.valid ? (
              <p
                data-testid="unit-result"
                className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums"
              >
                <span className="font-mono">{conversion.display}</span>{' '}
                <span className="text-base font-medium text-slate-600 dark:text-slate-400">
                  {ui.units[toUnit] ?? toUnit}
                </span>
              </p>
            ) : (
              <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                {ui.invalidNumber}
              </p>
            )}
            {conversion.valid && (
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                {ui.formulaLabel}:{' '}
                <span dir="ltr" className="font-mono tabular-nums inline-block">
                  {conversion.factorText}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!conversion.valid}
            onClick={handleCopy}
            className="min-h-[44px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            {copied ? (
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
        </div>
      </div>
    </ToolLayout>
  );
}
