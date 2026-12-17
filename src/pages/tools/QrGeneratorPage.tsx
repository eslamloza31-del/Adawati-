import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { SITE_CONFIG } from '../../config/site';
import { ToolLayout } from '../../components/ToolLayout';

type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export default function QrGeneratorPage() {
  const { t } = useI18n();
  const [text, setText] = useState('https://adawati.app');
  const [size, setSize] = useState(512);
  const [ecLevel, setEcLevel] = useState<ErrorCorrectionLevel>('M');
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [margin, setMargin] = useState(2);
  const [pngUrl, setPngUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [qrErrorType, setQrErrorType] = useState<'capacity' | 'encode' | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      setPngUrl('');
      setSvgMarkup('');
      setQrErrorType(null);
      return;
    }

    let cancelled = false;
    setQrErrorType(null);

    const opts = {
      width: size,
      margin,
      errorCorrectionLevel: ecLevel,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    };

    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, trimmed, { ...opts, width: 260 }).catch((err: unknown) => {
        if (!cancelled) {
          const isCapacity =
            trimmed.length > 1500 ||
            (err instanceof Error && /too big|capacity|amount of data/i.test(err.message));
          setQrErrorType(isCapacity ? 'capacity' : 'encode');
        }
      });
    }

    QRCode.toDataURL(trimmed, opts)
      .then((url) => {
        if (!cancelled) setPngUrl(url);
      })
      .catch(() => {
        if (!cancelled) {
          setPngUrl('');
          setSvgMarkup('');
        }
      });

    QRCode.toString(trimmed, { ...opts, type: 'svg' })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(svg);
      })
      .catch(() => {
        if (!cancelled) setSvgMarkup('');
      });

    return () => {
      cancelled = true;
    };
  }, [text, size, ecLevel, fgColor, bgColor, margin]);

  if (!t) return null;
  const ui = t.tools['qr-generator'].ui;
  const qrErrorMessage =
    qrErrorType === 'capacity'
      ? ui.capacityError
      : qrErrorType === 'encode'
        ? ui.encodeError
        : '';

  const handleDownloadPng = () => {
    if (!pngUrl) return;
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = 'adawati-qr.png';
    link.click();
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'adawati-qr.svg';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout toolId="qr-generator">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="qr-text-input"
                className="text-sm font-semibold text-slate-900 dark:text-white"
              >
                {ui.inputLabel}
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setText('https://adawati.app')}
                  className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {ui.presetUrl}
                </button>
                <button
                  type="button"
                  onClick={() => setText('WIFI:T:WPA;S:MyNetwork;P:MyPassword;;')}
                  className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {ui.presetWifi}
                </button>
                <button
                  type="button"
                  onClick={() => setText(`mailto:${SITE_CONFIG.brand.contactEmail}`)}
                  className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {ui.presetEmail}
                </button>
              </div>
            </div>
            <textarea
              id="qr-text-input"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={ui.inputPlaceholder}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="qr-size-select"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                {ui.sizeLabel}
              </label>
              <select
                id="qr-size-select"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value={256}>256 × 256</option>
                <option value={512}>512 × 512</option>
                <option value={768}>768 × 768</option>
                <option value={1024}>1024 × 1024</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="qr-ec-select"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                {ui.errorCorrectionLabel}
              </label>
              <select
                id="qr-ec-select"
                value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as ErrorCorrectionLevel)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="L">{ui.ecLow}</option>
                <option value="M">{ui.ecMedium}</option>
                <option value="Q">{ui.ecQuartile}</option>
                <option value="H">{ui.ecHigh}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                {ui.fgColorLabel}
              </span>
              <label
                htmlFor="qr-fg-color"
                className="flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 cursor-pointer"
              >
                <input
                  id="qr-fg-color"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 uppercase">
                  {fgColor}
                </span>
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                {ui.bgColorLabel}
              </span>
              <label
                htmlFor="qr-bg-color"
                className="flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 cursor-pointer"
              >
                <input
                  id="qr-bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 uppercase">
                  {bgColor}
                </span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="qr-margin-range"
                className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                <span>{ui.marginLabel}</span>
                <span className="font-mono text-xs tabular-nums">{margin}</span>
              </label>
              <input
                id="qr-margin-range"
                type="range"
                min={0}
                max={6}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full h-11 accent-blue-600 dark:accent-blue-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Preview & Download Column */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 flex flex-col items-center justify-center gap-5">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {ui.previewLabel}
          </span>

          {qrErrorMessage ? (
            <div
              role="alert"
              className="w-[260px] min-h-[260px] rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center p-6 text-center text-sm text-amber-800 dark:text-amber-200"
            >
              {qrErrorMessage}
            </div>
          ) : text.trim() ? (
            <div className="p-4 rounded-2xl bg-white shadow-sm border border-slate-200/80">
              <canvas
                ref={canvasRef}
                data-testid="qr-canvas"
                aria-label={ui.previewLabel}
                className="block max-w-full h-auto"
              />
            </div>
          ) : (
            <div className="w-[260px] h-[260px] rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {ui.emptyWarning}
            </div>
          )}

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!pngUrl}
              onClick={handleDownloadPng}
              className="min-h-[44px] px-3 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ui.downloadPng}</span>
            </button>
            <button
              type="button"
              disabled={!svgMarkup}
              onClick={handleDownloadSvg}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ui.downloadSvg}</span>
            </button>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
