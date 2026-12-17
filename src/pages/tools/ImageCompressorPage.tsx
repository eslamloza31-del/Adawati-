import React, { useEffect, useRef, useState } from 'react';
import { Download, ImageDown, RotateCcw, Upload } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { ToolLayout } from '../../components/ToolLayout';
import { calculateSavingsPercent, formatBytes } from '../../utils/formatters';
import {
  compressImageElement,
  getOutputExtension,
  isSupportedImageMime,
  type CompressedImageResult,
  type CompressionOutputFormat,
} from '../../utils/imageCompressor';

export default function ImageCompressorPage() {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [quality, setQuality] = useState<number>(80);
  const [maxWidth, setMaxWidth] = useState<number>(1600);
  const [outputFormat, setOutputFormat] = useState<CompressionOutputFormat>('auto');
  const [isCompressing, setIsCompressing] = useState(false);
  const [result, setResult] = useState<CompressedImageResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  useEffect(() => {
    if (!sourceFile || !sourceUrl || !t) return;

    let cancelled = false;
    setIsCompressing(true);

    const img = new Image();
    img.onload = async () => {
      if (cancelled) return;
      const compressed = await compressImageElement(img, sourceFile.type, {
        quality,
        maxWidth,
        outputFormat,
      });
      if (cancelled) {
        if (compressed?.url) URL.revokeObjectURL(compressed.url);
        return;
      }
      setIsCompressing(false);
      if (!compressed) {
        setErrorMsg(t.tools['image-compressor'].ui.invalidFileError);
        return;
      }
      setResult(compressed);
    };
    img.onerror = () => {
      if (!cancelled) {
        setIsCompressing(false);
        setErrorMsg(t.tools['image-compressor'].ui.invalidFileError);
      }
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [sourceFile, sourceUrl, quality, maxWidth, outputFormat, t]);

  if (!t) return null;
  const ui = t.tools['image-compressor'].ui;

  const handleFileSelected = (file: File | undefined | null) => {
    if (!file) return;
    if (!isSupportedImageMime(file.type)) {
      setErrorMsg(ui.invalidFileError);
      return;
    }
    setErrorMsg(null);
    setResult(null);
    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelected(e.dataTransfer.files?.[0]);
  };

  const handleDownload = () => {
    if (!result || !sourceFile) return;
    const ext = getOutputExtension(result.mimeType);
    const baseName = sourceFile.name.replace(/\.[^.]+$/, '');
    const link = document.createElement('a');
    link.href = result.url;
    link.download = `${baseName}-compressed.${ext}`;
    link.click();
  };

  const handleReset = () => {
    setSourceFile(null);
    setSourceUrl('');
    setResult(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const savingsPct =
    sourceFile && result ? calculateSavingsPercent(sourceFile.size, result.blob.size) : 0;

  return (
    <ToolLayout toolId="image-compressor">
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => handleFileSelected(e.target.files?.[0])}
          className="sr-only"
          aria-label={ui.selectFileButton}
        />

        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
          >
            {errorMsg}
          </p>
        )}

        {!sourceFile ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-8 sm:p-12 text-center space-y-4"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Upload className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {ui.dropzoneTitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {ui.dropzoneSubtitle} · {ui.supportedFormats}
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ImageDown className="w-4 h-4" aria-hidden="true" />
              <span>{ui.selectFileButton}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Compression Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 sm:p-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="img-quality-range"
                  className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  <span>{ui.qualityLabel}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums">{quality}%</span>
                </label>
                <input
                  id="img-quality-range"
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full h-11 accent-blue-600 dark:accent-blue-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="img-maxwidth-select"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  {ui.maxWidthLabel}
                </label>
                <select
                  id="img-maxwidth-select"
                  value={maxWidth}
                  onChange={(e) => setMaxWidth(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value={0}>{ui.originalLabel}</option>
                  <option value={1920}>1920 px</option>
                  <option value={1600}>1600 px</option>
                  <option value={1200}>1200 px</option>
                  <option value={800}>800 px</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="img-format-select"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  {ui.outputFormatLabel}
                </label>
                <select
                  id="img-format-select"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as CompressionOutputFormat)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="auto">{ui.formatAuto}</option>
                  <option value="image/webp">{ui.formatWebp}</option>
                  <option value="image/jpeg">{ui.formatJpeg}</option>
                  <option value="image/png">{ui.formatPng}</option>
                </select>
              </div>
            </div>

            {/* Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{ui.originalLabel}</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                  {formatBytes(sourceFile.size)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{ui.compressedLabel}</p>
                <p className="text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums mt-1">
                  {isCompressing
                    ? '...'
                    : result
                    ? formatBytes(result.blob.size)
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{ui.savedLabel}</p>
                <p
                  data-testid="compression-savings"
                  className={`text-lg font-bold tabular-nums mt-1 ${
                    savingsPct > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {isCompressing ? '...' : `${savingsPct}%`}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{ui.dimensionsLabel}</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                  {result ? `${result.width}×${result.height}` : '—'}
                </p>
              </div>
            </div>

            {result && savingsPct <= 0 && (
              <p className="text-xs sm:text-sm text-amber-700 dark:text-amber-300">
                {ui.noSavingsNote}
              </p>
            )}

            {/* Preview & Actions */}
            {result && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row items-center gap-6">
                <img
                  src={result.url}
                  alt={sourceFile.name}
                  width={result.width}
                  height={result.height}
                  decoding="async"
                  className="w-40 h-40 object-contain rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
                />
                <div className="flex-1 space-y-3 text-center sm:text-start">
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {ui.privacyBadge}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-sm">
                    {sourceFile.name}
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="min-h-[44px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>{ui.downloadCompressed}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>{ui.compressAnother}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
