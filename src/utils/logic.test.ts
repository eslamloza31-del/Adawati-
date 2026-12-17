import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLocalizedPath,
  detectBrowserLanguage,
  stripLanguagePrefix,
} from '../i18n/detect';
import { analyzeText } from './wordCounter';
import { convertUnit, formatConvertedNumber } from './unitConverter';
import { generateSecurePassword } from './passwordGenerator';
import {
  calculateSavingsPercent,
  formatBytes,
  validateContactInput,
} from './formatters';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import express from 'express';
import { SITE_CONFIG } from '../config/site';
import { GUIDE_MANIFEST, getPublishedGuideAlternates } from '../content/guides/manifest';
import { injectServerSeoHtml, resolveRouteSeo } from './serverSeo';
import { buildSafeEmailSrcDoc, SlidingWindowRateLimiter } from './mailTmClient';
import {
  computeTargetDimensions,
  getOutputExtension,
  isSupportedImageMime,
  resolveOutputMime,
} from './imageCompressor';
import { IpSlidingWindowLimiter } from '../../server/middleware/rateLimit';
import {
  extractBearerToken,
  validateCredentialPayload,
  validateMessageId,
} from '../../server/routes/mailtm';
import {
  CONTACT_FIELD_LIMITS,
  createContactRouter,
  DESTINATION_CONTACT_EMAIL,
  resolveConfiguredWebhookUrl,
  validateContactPayload,
  verifyWebhookDeliveryResponse,
} from '../../server/routes/contact';
import {
  compressionMiddleware,
  isCompressibleContentType,
  selectCompressionEncoding,
  shouldCompressResponse,
} from '../../server/middleware/compression';
import {
  API_CSP_VALUE,
  buildSecurityHeaders,
  createHealthPayload,
  getStaticAssetCacheControl,
  isHttpsRequest,
  isStaticAssetRequest,
  PAGE_CSP_REPORT_ONLY_VALUE,
  shouldReturnDevStatic404,
} from '../../server/middleware/security';
import { isAdPlacementReady, isValidAdPublisherId } from './ads';
import {
  diffStructureKeys,
  findEmptyTranslationLeaves,
  getNestedTranslationValue,
  inspectLocaleStructure,
  validateLocaleDictionaryContract,
} from './localeIntegrity';

test('language detection respects stored preference first, then browser languages', () => {
  assert.equal(detectBrowserLanguage(['fr-FR'], 'en-US', 'ar'), 'ar');
  assert.equal(detectBrowserLanguage(['ar-EG', 'en-US'], 'en-US', null), 'ar');
  assert.equal(detectBrowserLanguage(['tr-TR'], 'en-US', null), 'tr');
  assert.equal(detectBrowserLanguage(['id-ID'], 'en-US', null), 'id');
  assert.equal(detectBrowserLanguage(['de-DE'], 'ja-JP', null), 'en');
  assert.equal(buildLocalizedPath('ar', '/tools/qr-generator'), '/ar/tools/qr-generator');
  assert.deepEqual(stripLanguagePrefix('/fr/tools/unit-converter'), {
    lang: 'fr',
    rest: 'tools/unit-converter',
  });
});

test('wordCounter counts English and Arabic words, sentences, and reading time accurately', () => {
  const empty = analyzeText('   ');
  assert.equal(empty.words, 0);
  assert.equal(empty.sentences, 0);

  const sample = 'Hello world! Testing Adawati tools.\n\nSecond paragraph here.';
  const stats = analyzeText(sample);
  assert.equal(stats.words, 8);
  assert.equal(stats.sentences, 3);
  assert.equal(stats.paragraphs, 2);
  assert.ok(stats.readingTimeSeconds >= 1);

  const arStats = analyzeText('مرحبا بكم في منصة أدواتي السريعة. هذه تجربة ثانية!');
  assert.equal(arStats.words, 9);
  assert.equal(arStats.sentences, 2);
});

test('unitConverter converts metric, imperial, binary data, and negative temperatures accurately', () => {
  assert.equal(Math.round(convertUnit('length', 1, 'km', 'm')), 1000);
  assert.ok(Math.abs(convertUnit('length', 1, 'mi', 'km') - 1.609344) < 1e-6);
  assert.equal(convertUnit('temperature', -40, 'c', 'f'), -40);
  assert.equal(Math.round(convertUnit('temperature', 212, 'f', 'c')), 100);
  assert.equal(Math.round(convertUnit('temperature', 0, 'c', 'k') * 100) / 100, 273.15);
  assert.equal(convertUnit('data', 1, 'gb', 'mb'), 1024);
  assert.equal(formatConvertedNumber(1000.0000000001), '1000');
});

test('passwordGenerator honors requested length, character pools, and ambiguous exclusion', () => {
  const res = generateSecurePassword({
    length: 18,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: false,
    excludeAmbiguous: true,
  });
  assert.equal(res.password.length, 18);
  assert.ok(!/[0Oo1lI]/.test(res.password));
  assert.ok(res.entropyBits >= 90);
  assert.equal(res.strength, 'strong');

  const emptyPool = generateSecurePassword({
    length: 12,
    uppercase: false,
    lowercase: false,
    numbers: false,
    symbols: false,
    excludeAmbiguous: false,
  });
  assert.equal(emptyPool.password, '');
});

test('formatters compute savings and validate contact form inputs', () => {
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(calculateSavingsPercent(1000, 250), 75);
  assert.deepEqual(
    validateContactInput({ name: '', email: 'a@b.com', subject: 'Hi', message: 'Valid longer message.' }),
    { ok: false, errorType: 'required' }
  );
  assert.deepEqual(
    validateContactInput({ name: 'Ali', email: 'bad-email', subject: 'Hi', message: 'Valid longer message.' }),
    { ok: false, errorType: 'email' }
  );
  assert.deepEqual(
    validateContactInput({ name: 'Ali', email: 'ali@example.com', subject: 'Hi', message: 'Short' }),
    { ok: false, errorType: 'tooShort' }
  );
  assert.deepEqual(
    validateContactInput({
      name: 'Ali',
      email: 'ali@example.com',
      subject: 'Hi',
      message: 'x'.repeat(3001),
    }),
    { ok: false, errorType: 'tooLong' }
  );
  assert.deepEqual(
    validateContactInput({
      name: 'Ali',
      email: 'ali@example.com',
      subject: 'Tool suggestion',
      message: 'Thank you for building Adawati utilities.',
    }),
    { ok: true }
  );
});

test('SlidingWindowRateLimiter enforces max requests per window without dropping tasks', async () => {
  const limiter = new SlidingWindowRateLimiter(3, 120);
  const start = Date.now();
  const results = await Promise.all([
    limiter.schedule(async () => 1),
    limiter.schedule(async () => 2),
    limiter.schedule(async () => 3),
    limiter.schedule(async () => 4),
  ]);
  const elapsed = Date.now() - start;
  assert.deepEqual(results, [1, 2, 3, 4]);
  assert.ok(elapsed >= 100, `Expected throttle delay >= 100ms, got ${elapsed}ms`);
});

test('GUIDE_MANIFEST and reciprocal hreflang alternates only include published language routes', () => {
  assert.equal(GUIDE_MANIFEST.length, 6);
  const firstAlts = getPublishedGuideAlternates(GUIDE_MANIFEST[0].topicId);
  for (const lang of SITE_CONFIG.i18n.supported) {
    assert.ok(firstAlts[lang], `Expected alternate guide slug for ${lang}`);
  }
  assert.deepEqual(getPublishedGuideAlternates('non-existent-topic'), {});
});

test('resolveRouteSeo and injectServerSeoHtml emit valid per-route metadata, canonical, hreflang, and 404 noindex', async () => {
  const template = fs.readFileSync(path.resolve('index.html'), 'utf8');

  const arTool = await resolveRouteSeo('/ar/tools/temp-mail');
  assert.ok(arTool);
  assert.equal(arTool.statusCode, 200);
  assert.equal(arTool.dir, 'rtl');
  const arHtml = injectServerSeoHtml(template, arTool, 'https://adawati.app');
  assert.match(arHtml, /<html lang="ar" dir="rtl"/);
  assert.match(arHtml, /<link rel="canonical" href="https:\/\/adawati\.app\/ar\/tools\/temp-mail" \/>/);
  assert.match(arHtml, /hreflang="x-default" href="https:\/\/adawati\.app\/en\/tools\/temp-mail"/);
  assert.match(arHtml, /"@type":"WebApplication"/);
  assert.match(arHtml, /"@type":"BreadcrumbList"/);
  assert.doesNotMatch(arHtml, /AggregateRating/);

  const enGuide = await resolveRouteSeo('/en/guides/disposable-email-privacy');
  assert.ok(enGuide);
  assert.equal(enGuide.statusCode, 200);
  const guideHtml = injectServerSeoHtml(template, enGuide, 'https://adawati.app');
  assert.match(guideHtml, /<meta property="og:type" content="article" \/>/);
  assert.match(guideHtml, /"@type":"TechArticle"/);

  const missingGuide = await resolveRouteSeo('/en/guides/not-a-real-guide');
  assert.ok(missingGuide);
  assert.equal(missingGuide.statusCode, 404);
  const missingHtml = injectServerSeoHtml(template, missingGuide, 'https://adawati.app');
  assert.match(missingHtml, /<meta name="robots" content="noindex, follow" \/>/);
  assert.doesNotMatch(missingHtml, /<link rel="canonical"/);
});

test('all published XML sitemaps and locale SEO metadata pass coverage and length bounds', async () => {
  for (const lang of SITE_CONFIG.i18n.supported) {
    const t = JSON.parse(
      fs.readFileSync(path.resolve(`src/i18n/locales/${lang}.json`), 'utf8')
    );
    assert.ok(t.meta.homeTitle.length <= 60, `${lang} homeTitle too long`);
    assert.ok(
      t.meta.homeDescription.length >= 120 && t.meta.homeDescription.length <= 160,
      `${lang} homeDescription out of range (${t.meta.homeDescription.length})`
    );
    for (const tool of SITE_CONFIG.tools) {
      const tc = t.tools[tool.id];
      assert.ok(tc.seoTitle.length <= 60, `${lang}/${tool.id} title too long (${tc.seoTitle.length})`);
      assert.ok(
        tc.seoDescription.length >= 120 && tc.seoDescription.length <= 160,
        `${lang}/${tool.id} desc out of range (${tc.seoDescription.length})`
      );
    }

    const mod = (await import(`../content/guides/${lang}.ts`)) as {
      guides: { seoTitle: string; seoDescription: string; slug: string }[];
    };
    assert.equal(mod.guides.length, 6);
    const sitemap = fs.readFileSync(path.resolve(`public/sitemap-${lang}.xml`), 'utf8');
    assert.ok(sitemap.includes(`https://adawati.app/${lang}/guides`));
    for (const g of mod.guides) {
      assert.ok(g.seoTitle.length <= 60, `${lang} guide ${g.slug} title too long`);
      assert.ok(
        g.seoDescription.length >= 120 && g.seoDescription.length <= 160,
        `${lang} guide ${g.slug} desc out of range (${g.seoDescription.length})`
      );
      assert.ok(
        sitemap.includes(`https://adawati.app/${lang}/guides/${g.slug}`),
        `Sitemap missing guide URL for ${lang}/${g.slug}`
      );
    }
  }
});

test('wordCounter counts vocalized Arabic words with diacritics as single words', () => {
  const vocalized = analyzeText('مَرْحَباً بِكُمْ فِي أَدَوَاتِي!');
  assert.equal(vocalized.words, 4);
  assert.equal(vocalized.sentences, 1);
  assert.ok(vocalized.topKeywords.some((k) => k.word === 'مرحبا'));
});

test('unitConverter supports weight, volume, area conversions and rejects non-finite numbers', () => {
  assert.equal(Math.round(convertUnit('area', 1, 'sqkm', 'sqm')), 1_000_000);
  assert.ok(Math.abs(convertUnit('volume', 1, 'gal', 'l') - 3.785411784) < 1e-6);
  assert.ok(Math.abs(convertUnit('weight', 1, 'lb', 'kg') - 0.45359237) < 1e-6);
  assert.throws(() => convertUnit('length', Number.NaN, 'm', 'km'));
  assert.throws(() => convertUnit('length', Number.POSITIVE_INFINITY, 'm', 'km'));
});

test('imageCompressor helpers enforce mime types, scale proportionally, and resolve auto output format', () => {
  assert.equal(isSupportedImageMime('image/jpeg'), true);
  assert.equal(isSupportedImageMime('image/png'), true);
  assert.equal(isSupportedImageMime('image/webp'), true);
  assert.equal(isSupportedImageMime('image/svg+xml'), false);
  assert.deepEqual(computeTargetDimensions(4000, 2000, 1600), { width: 1600, height: 800 });
  assert.deepEqual(computeTargetDimensions(800, 600, 1600), { width: 800, height: 600 });
  assert.equal(resolveOutputMime('image/png', 'auto'), 'image/webp');
  assert.equal(resolveOutputMime('image/jpeg', 'auto'), 'image/jpeg');
  assert.equal(getOutputExtension('image/webp'), 'webp');
  assert.equal(getOutputExtension('image/jpeg'), 'jpg');
});

test('Mail.tm backend validators and IP rate limiter enforce strict schemas and bounds', () => {
  assert.deepEqual(
    validateCredentialPayload({ address: 'Test_User@Example.COM', password: 'StrongPassword1!' }),
    { address: 'test_user@example.com', password: 'StrongPassword1!' }
  );
  assert.equal(validateCredentialPayload({ address: 'bad-email', password: 'StrongPassword1!' }), null);
  assert.equal(
    validateCredentialPayload({ address: 'a@b.com', password: 'short' }),
    null
  );
  assert.equal(
    validateCredentialPayload({ address: 'a@b.com', password: 'StrongPassword1!', extra: true }),
    null
  );

  assert.equal(extractBearerToken('Bearer ' + 'a'.repeat(32)), 'a'.repeat(32));
  assert.equal(extractBearerToken('Bearer too-short'), null);
  assert.equal(extractBearerToken('Basic abc123'), null);

  assert.equal(validateMessageId('msg_12345678'), 'msg_12345678');
  assert.equal(validateMessageId('../etc/passwd'), null);
  assert.equal(validateMessageId('ab'), null);

  const limiter = new IpSlidingWindowLimiter({ maxRequests: 2, windowMs: 1000 });
  assert.equal(limiter.check('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 1100).allowed, true);
  const blocked = limiter.check('1.2.3.4', 1200);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
  assert.equal(limiter.check('1.2.3.4', 2500).allowed, true);
});

test('buildSafeEmailSrcDoc strips scripts, iframes, event handlers, and javascript URIs', () => {
  const safe = buildSafeEmailSrcDoc([
    '<p onclick="alert(1)">Hello</p>',
    '<script>fetch("https://evil.test")</script>',
    '<a href="javascript:alert(2)">Click</a>',
    '<iframe src="https://evil.test"></iframe>',
  ]);
  assert.ok(!safe.includes('<script'));
  assert.ok(!safe.includes('<iframe'));
  assert.ok(!safe.includes('onclick='));
  assert.ok(!safe.includes('javascript:'));
  assert.ok(safe.includes('Content-Security-Policy'));
  assert.ok(safe.includes('Hello'));
});

test('server security headers, health payload, and static asset 404 guards behave correctly', () => {
  const apiHeaders = buildSecurityHeaders(true, { isProduction: true, isHttps: true });
  assert.equal(apiHeaders['X-Content-Type-Options'], 'nosniff');
  assert.equal(apiHeaders['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.ok(apiHeaders['Permissions-Policy']);
  assert.equal(apiHeaders['X-Frame-Options'], 'DENY');
  assert.equal(apiHeaders['Content-Security-Policy'], API_CSP_VALUE);
  assert.equal(apiHeaders['Strict-Transport-Security'], 'max-age=31536000; includeSubDomains');

  const pageDevHeaders = buildSecurityHeaders(false, { isProduction: false, isHttps: true });
  assert.equal(pageDevHeaders['Strict-Transport-Security'], undefined);
  assert.equal(pageDevHeaders['Content-Security-Policy-Report-Only'], PAGE_CSP_REPORT_ONLY_VALUE);
  assert.equal(pageDevHeaders['Content-Security-Policy-Report-Only'].includes('unsafe-eval'), false);

  const pageHttpProdHeaders = buildSecurityHeaders(false, { isProduction: true, isHttps: false });
  assert.equal(pageHttpProdHeaders['Strict-Transport-Security'], undefined);

  const pageHttpsProdHeaders = buildSecurityHeaders(false, { isProduction: true, isHttps: true });
  assert.equal(pageHttpsProdHeaders['X-Content-Type-Options'], 'nosniff');
  assert.equal(pageHttpsProdHeaders['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(pageHttpsProdHeaders['X-Frame-Options'], undefined);
  assert.equal(
    pageHttpsProdHeaders['Strict-Transport-Security'],
    'max-age=31536000; includeSubDomains'
  );
  assert.equal(
    pageHttpsProdHeaders['Content-Security-Policy-Report-Only'],
    PAGE_CSP_REPORT_ONLY_VALUE
  );

  assert.equal(isHttpsRequest({ secure: true, headers: {} }), true);
  assert.equal(isHttpsRequest({ secure: false, headers: { 'x-forwarded-proto': 'https, http' } }), true);
  assert.equal(isHttpsRequest({ secure: false, headers: { 'x-forwarded-proto': 'http' } }), false);
  assert.equal(isHttpsRequest({ secure: false, headers: {} }), false);

  const health = createHealthPayload();
  assert.equal(health.status, 'ok');
  assert.equal(health.service, 'adawati');
  assert.ok(typeof health.timestamp === 'string' && !Number.isNaN(Date.parse(health.timestamp)));

  assert.equal(isStaticAssetRequest('/assets/index-abc123.js'), true);
  assert.equal(isStaticAssetRequest('/missing.css'), true);
  assert.equal(isStaticAssetRequest('/missing.png'), true);
  assert.equal(isStaticAssetRequest('/favicon.ico'), true);
  assert.equal(isStaticAssetRequest('/fonts/cairo.woff2'), true);
  assert.equal(isStaticAssetRequest('/en/sitemap-extra.xml'), true);

  assert.equal(isStaticAssetRequest('/'), false);
  assert.equal(isStaticAssetRequest('/en/'), false);
  assert.equal(isStaticAssetRequest('/ar/tools/temp-mail'), false);
  assert.equal(isStaticAssetRequest('/fr/guides/disposable-email-privacy'), false);
  assert.equal(isStaticAssetRequest('/en/non-existent-route'), false);
});

test('ad placement readiness rejects empty and dummy publisher IDs and respects enabled flag', () => {
  assert.equal(isValidAdPublisherId(''), false);
  assert.equal(isValidAdPublisherId(undefined), false);
  assert.equal(isValidAdPublisherId('pub-0000000000000000'), false);
  assert.equal(isValidAdPublisherId('ca-pub-0000000000000000'), false);
  assert.equal(isValidAdPublisherId('pub-1234567890123456'), true);
  assert.equal(isValidAdPublisherId('ca-pub-1234567890123456'), true);

  assert.equal(isAdPlacementReady(SITE_CONFIG.ads), false);
  assert.equal(isAdPlacementReady({ enabled: true, publisherId: 'pub-0000000000000000' }), false);
  assert.equal(isAdPlacementReady({ enabled: false, publisherId: 'ca-pub-1234567890123456' }), false);
  assert.equal(isAdPlacementReady({ enabled: true, publisherId: 'ca-pub-1234567890123456' }), true);
});

test('all six locale JSON files share identical key structures, non-empty values, Stage 3 keys, and LocaleDictionary compatibility', () => {
  const locales = Object.fromEntries(
    SITE_CONFIG.i18n.supported.map((lang) => {
      const raw = fs.readFileSync(path.resolve(`src/i18n/locales/${lang}.json`), 'utf8');
      return [lang, JSON.parse(raw) as unknown];
    })
  );

  const baselineLang = 'en';
  const baseline = inspectLocaleStructure(locales[baselineLang]);

  const stage3Keys = [
    'nav.mainNavLabel',
    'toolCommon.breadcrumbLabel',
    'tools.qr-generator.ui.capacityError',
    'tools.qr-generator.ui.encodeError',
    'footer.sitemapLabel',
    'footer.adsTxtLabel',
    'contactForm.submittingButton',
    'contactForm.errorTooShort',
    'contactForm.errorTooLong',
    'contactForm.errorRateLimit',
    'contactForm.errorUnavailable',
    'contactForm.errorSendFailed',
  ];

  for (const lang of SITE_CONFIG.i18n.supported) {
    const localeData = locales[lang];
    const inspected = inspectLocaleStructure(localeData);

    const diff = diffStructureKeys(baseline.structureKeys, inspected.structureKeys);
    assert.deepEqual(diff.missing, [], `${lang}.json is missing keys compared to ${baselineLang}.json`);
    assert.deepEqual(diff.extra, [], `${lang}.json has extra keys compared to ${baselineLang}.json`);

    const emptyLeaves = findEmptyTranslationLeaves(inspected.leaves);
    assert.deepEqual(emptyLeaves, [], `${lang}.json has empty or invalid translation values`);

    for (const keyPath of stage3Keys) {
      const val = getNestedTranslationValue(localeData, keyPath);
      assert.equal(
        typeof val === 'string' && val.trim().length > 0,
        true,
        `${lang}.json missing non-empty required key "${keyPath}"`
      );
    }

    const contractErrors = validateLocaleDictionaryContract(localeData);
    assert.deepEqual(contractErrors, [], `${lang}.json failed LocaleDictionary contract check`);
  }
});

async function withMountedContactRouter(
  options: Parameters<typeof createContactRouter>[0],
  run: (baseUrl: string) => Promise<void>
): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '16kb' }));
  app.use('/api/contact', createContactRouter(options));

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('contact validators enforce bounds, header injection protection, HTTPS webhooks, and confirmation parsing', () => {
  assert.equal(validateContactPayload(null).ok, false);
  assert.equal(
    validateContactPayload({
      name: 'Ali',
      email: 'ali@example.com',
      subject: 'Hello',
      message: 'A valid message over ten chars.',
      unexpected: 'nope',
    }).ok,
    false
  );
  assert.equal(
    validateContactPayload({
      name: 'Ali\r\nBcc: evil@test.com',
      email: 'ali@example.com',
      subject: 'Hello',
      message: 'A valid message over ten chars.',
    }).ok,
    false
  );
  assert.deepEqual(
    validateContactPayload({
      name: 'Ali',
      email: 'ali@example.com',
      subject: 'Hi',
      message: 'x'.repeat(CONTACT_FIELD_LIMITS.messageMax + 1),
    }),
    {
      ok: false,
      errorType: 'tooLong',
      error: 'One or more fields exceed the maximum allowed length.',
    }
  );

  assert.equal(resolveConfiguredWebhookUrl('https://script.google.com/macros/s/abc/exec'), 'https://script.google.com/macros/s/abc/exec');
  assert.equal(resolveConfiguredWebhookUrl('http://script.google.com/macros/s/abc/exec'), null);
  assert.equal(resolveConfiguredWebhookUrl('https://127.0.0.1/hook'), null);
  assert.equal(resolveConfiguredWebhookUrl('https://localhost/hook'), null);
  assert.equal(resolveConfiguredWebhookUrl(''), null);

  assert.equal(verifyWebhookDeliveryResponse(200, 'application/json', '{"ok":true}'), true);
  assert.equal(verifyWebhookDeliveryResponse(200, 'text/plain', '{"ok":true}'), true);
  assert.equal(verifyWebhookDeliveryResponse(200, 'text/plain', 'OK'), false);
  assert.equal(verifyWebhookDeliveryResponse(200, 'application/json', '{"message":"queued"}'), false);
  assert.equal(verifyWebhookDeliveryResponse(200, 'application/json', '{"ok":false,"error":"quota"}'), false);
  assert.equal(verifyWebhookDeliveryResponse(200, 'application/json', '{invalid-json'), false);
  assert.equal(verifyWebhookDeliveryResponse(200, 'text/html', '<!doctype html><html><body>Login</body></html>'), false);
  assert.equal(verifyWebhookDeliveryResponse(200, 'application/json', ''), false);
  assert.equal(verifyWebhookDeliveryResponse(500, 'application/json', '{"ok":true}'), false);
});

test('POST /api/contact validates inputs, rejects missing webhook configuration with 503, and forwards confirmed deliveries', async () => {
  const validBody = {
    name: 'Sara Mansour',
    email: 'Sara@Example.com',
    subject: 'Tool suggestion',
    message: 'Please consider adding a JSON formatter tool.',
    lang: 'fr',
  };

  // 1. Missing CONTACT_WEBHOOK_URL -> 503 Service Unavailable (never simulates delivery)
  await withMountedContactRouter({ webhookUrl: '' }, async (baseUrl) => {
    const invalidRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validBody, email: 'invalid-email' }),
    });
    assert.equal(invalidRes.status, 400);
    const invalidJson = (await invalidRes.json()) as { code: string; errorType: string };
    assert.equal(invalidJson.code, 'INVALID_INPUT');
    assert.equal(invalidJson.errorType, 'email');

    const unconfiguredRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validBody),
    });
    assert.equal(unconfiguredRes.status, 503);
    const unconfiguredJson = (await unconfiguredRes.json()) as { code: string; ok?: boolean };
    assert.equal(unconfiguredJson.code, 'SERVICE_UNAVAILABLE');
    assert.equal(unconfiguredJson.ok, undefined);
  });

  // 2. Successful mock webhook response (including Google Apps Script 302 -> GET echo redirect) -> 200 OK
  const calls: { url: string; method?: string; headers?: Record<string, string>; payload?: Record<string, unknown> }[] = [];
  const secretWebhook = 'https://script.google.com/macros/s/SECRET_DEPLOY_ID_123/exec';
  const echoRedirectUrl = 'https://script.googleusercontent.com/macros/echo?user_content_key=abc123';
  await withMountedContactRouter(
    {
      webhookUrl: secretWebhook,
      fetchImpl: async (input, init) => {
        const url = String(input);
        const headers = (init?.headers ?? {}) as Record<string, string>;
        if (url === secretWebhook) {
          calls.push({
            url,
            method: init?.method,
            headers,
            payload: JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>,
          });
          return new Response(null, {
            status: 302,
            headers: { location: echoRedirectUrl },
          });
        }
        calls.push({ url, method: init?.method, headers });
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      },
    },
    async (baseUrl) => {
      const okRes = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      });
      assert.equal(okRes.status, 200);
      const rawText = await okRes.text();
      assert.ok(!rawText.includes('SECRET_DEPLOY_ID_123'));
      const okJson = JSON.parse(rawText) as { ok: boolean; destination: string };
      assert.equal(okJson.ok, true);
      assert.equal(okJson.destination, DESTINATION_CONTACT_EMAIL);

      assert.equal(calls.length, 2);
      assert.equal(calls[0].url, secretWebhook);
      assert.equal(calls[0].method, 'POST');
      assert.equal(calls[0].headers?.['Content-Type'], 'application/json');
      assert.equal(calls[0].headers?.Accept, 'application/json');
      assert.deepEqual(Object.keys(calls[0].payload ?? {}).sort(), [
        'email',
        'lang',
        'message',
        'name',
        'source',
        'subject',
        'submittedAt',
        'to',
      ]);
      assert.equal(calls[0].payload?.to, DESTINATION_CONTACT_EMAIL);
      assert.equal(calls[0].payload?.source, 'adawati-contact-form');
      assert.equal(calls[0].payload?.email, 'sara@example.com');
      assert.equal(calls[0].payload?.lang, 'fr');
      assert.equal(calls[1].url, echoRedirectUrl);
      assert.equal(calls[1].method, 'GET');
    }
  );
});

test('POST /api/contact handles upstream failure, unsafe redirects, unconfirmed HTML/JSON responses, timeouts, and IP rate limits', async () => {
  const validBody = {
    name: 'Tariq Ali',
    email: 'tariq@example.com',
    subject: 'Bug report',
    message: 'Testing upstream failure and rate limiting behavior cleanly.',
    lang: 'en',
  };

  // Upstream HTTP 500 failure
  await withMountedContactRouter(
    {
      webhookUrl: 'https://script.google.com/macros/s/deploy-id/exec',
      fetchImpl: async () => new Response('Server error', { status: 500 }),
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 502);
      const body = (await res.json()) as { code: string };
      assert.equal(body.code, 'UPSTREAM_ERROR');
    }
  );

  // Redirect to insecure/private target rejected
  await withMountedContactRouter(
    {
      webhookUrl: 'https://script.google.com/macros/s/deploy-id/exec',
      fetchImpl: async () =>
        new Response(null, {
          status: 302,
          headers: { location: 'http://127.0.0.1/internal' },
        }),
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 502);
    }
  );

  // Upstream HTTP 200 returning HTML error page instead of delivery confirmation
  await withMountedContactRouter(
    {
      webhookUrl: 'https://script.google.com/macros/s/deploy-id/exec',
      fetchImpl: async () =>
        new Response('<html><body>Sign in required</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        }),
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 502);
    }
  );

  // Upstream HTTP 200 returning {"ok":false}
  await withMountedContactRouter(
    {
      webhookUrl: 'https://script.google.com/macros/s/deploy-id/exec',
      fetchImpl: async () =>
        new Response(JSON.stringify({ ok: false }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 502);
    }
  );

  // Upstream timeout
  await withMountedContactRouter(
    {
      webhookUrl: 'https://script.google.com/macros/s/deploy-id/exec',
      fetchImpl: async () => {
        const err = new Error('The operation was aborted due to timeout');
        err.name = 'TimeoutError';
        throw err;
      },
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 504);
      const body = (await res.json()) as { code: string };
      assert.equal(body.code, 'UPSTREAM_TIMEOUT');
    }
  );

  // Rate limiting enforcement
  await withMountedContactRouter(
    {
      webhookUrl: 'https://script.google.com/macros/s/deploy-id/exec',
      maxRequests: 5,
      windowMs: 10 * 60_000,
      fetchImpl: async () =>
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    },
    async (baseUrl) => {
      for (let i = 0; i < 5; i++) {
        const ok = await fetch(`${baseUrl}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(validBody),
        });
        assert.equal(ok.status, 200);
      }
      const blocked = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      });
      assert.equal(blocked.status, 429);
      assert.ok(blocked.headers.get('retry-after'));
      const bodyBlocked = (await blocked.json()) as { code: string };
      assert.equal(bodyBlocked.code, 'RATE_LIMITED');
    }
  );
});

test('Task 1 policy disclosures, official contact email, and guide depth stay consistent across all six languages', async () => {
  const srcFiles: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (/\.(ts|tsx|json)$/.test(entry.name) && entry.name !== 'logic.test.ts') {
        srcFiles.push(fullPath);
      }
    }
  };
  walk(path.resolve('src'));
  for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      content.includes('hello@adawati.app'),
      false,
      `Found stale email hello@adawati.app in ${file}`
    );
  }

  for (const lang of SITE_CONFIG.i18n.supported) {
    const locale = JSON.parse(
      fs.readFileSync(path.resolve(`src/i18n/locales/${lang}.json`), 'utf8')
    ) as {
      legal: {
        about: { sections: { body: string }[] };
        privacy: { sections: { body: string }[] };
        terms: { sections: { body: string }[] };
        contact: { sections: { body: string }[] };
        cookies: { sections: { body: string }[] };
      };
    };

    assert.ok(locale.legal.about.sections.length >= 4, `${lang} about needs >= 4 sections`);
    assert.ok(locale.legal.privacy.sections.length >= 5, `${lang} privacy needs >= 5 sections`);
    assert.ok(locale.legal.terms.sections.length >= 4, `${lang} terms needs >= 4 sections`);
    assert.ok(locale.legal.cookies.sections.length >= 4, `${lang} cookies needs >= 4 sections`);

    const privacyText = locale.legal.privacy.sections.map((s) => s.body).join(' ');
    assert.ok(privacyText.includes('/api/mailtm'), `${lang} privacy missing /api/mailtm disclosure`);
    assert.ok(privacyText.includes('/api/contact'), `${lang} privacy missing /api/contact disclosure`);
    assert.ok(
      privacyText.includes('adawati.contact@gmail.com'),
      `${lang} privacy missing official email`
    );

    const cookiesText = locale.legal.cookies.sections.map((s) => s.body).join(' ');
    assert.ok(
      cookiesText.includes('https://adssettings.google.com/'),
      `${lang} cookies missing Google Ad Settings link`
    );
    assert.ok(cookiesText.includes('Google AdSense'), `${lang} cookies missing Google AdSense`);
    assert.ok(cookiesText.includes('DoubleClick'), `${lang} cookies missing DoubleClick`);

    const contactText = locale.legal.contact.sections.map((s) => s.body).join(' ');
    assert.ok(
      contactText.includes('adawati.contact@gmail.com'),
      `${lang} contact missing official email`
    );

    const mod = (await import(`../content/guides/${lang}.ts`)) as {
      guides: {
        slug: string;
        keyTakeaways: string[];
        sections: { heading: string; paragraphs: string[] }[];
        faqs: { q: string; a: string }[];
      }[];
    };
    for (const g of mod.guides) {
      assert.ok(g.keyTakeaways.length >= 3, `${lang}/${g.slug} needs >= 3 keyTakeaways`);
      assert.ok(g.sections.length >= 3, `${lang}/${g.slug} needs >= 3 sections`);
      assert.ok(g.faqs.length >= 2, `${lang}/${g.slug} needs >= 2 FAQs`);
    }
  }
});

test('compression helper selects br/gzip safely and respects binary, small, and no-transform responses', () => {
  assert.equal(selectCompressionEncoding('gzip, deflate, br'), 'br');
  assert.equal(selectCompressionEncoding('gzip, deflate'), 'gzip');
  assert.equal(selectCompressionEncoding('br;q=0.5, gzip;q=0.9'), 'gzip');
  assert.equal(selectCompressionEncoding('br;q=0'), null);
  assert.equal(selectCompressionEncoding(undefined), null);

  assert.equal(isCompressibleContentType('application/json; charset=utf-8'), true);
  assert.equal(isCompressibleContentType('text/html; charset=utf-8'), true);
  assert.equal(isCompressibleContentType('image/svg+xml'), true);
  assert.equal(isCompressibleContentType('image/png'), false);
  assert.equal(isCompressibleContentType('image/webp'), false);
  assert.equal(isCompressibleContentType('font/woff2'), false);
  assert.equal(isCompressibleContentType('text/event-stream'), false);

  assert.equal(
    shouldCompressResponse({
      method: 'GET',
      statusCode: 200,
      contentType: 'application/javascript',
      contentEncoding: undefined,
      cacheControl: undefined,
      contentLength: undefined,
      knownBodyBytes: 4096,
      threshold: 1024,
    }),
    true
  );
  assert.equal(
    shouldCompressResponse({
      method: 'GET',
      statusCode: 200,
      contentType: 'application/json',
      contentEncoding: undefined,
      cacheControl: 'no-store',
      contentLength: undefined,
      knownBodyBytes: 256,
      threshold: 1024,
    }),
    false
  );
  assert.equal(
    shouldCompressResponse({
      method: 'GET',
      statusCode: 200,
      contentType: 'text/plain',
      contentEncoding: undefined,
      cacheControl: 'no-transform',
      contentLength: undefined,
      knownBodyBytes: 4096,
      threshold: 1024,
    }),
    false
  );
  assert.equal(
    shouldCompressResponse({
      method: 'HEAD',
      statusCode: 200,
      contentType: 'text/html',
      contentEncoding: undefined,
      cacheControl: undefined,
      contentLength: undefined,
      knownBodyBytes: 4096,
      threshold: 1024,
    }),
    false
  );
});

test('compressionMiddleware compresses large JSON/streamed responses with br and gzip while skipping small payloads and images', async () => {
  const app = express();
  app.use(compressionMiddleware());
  app.get('/small.json', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });
  app.get('/large.json', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ items: Array.from({ length: 80 }, (_, idx) => ({ id: idx, label: 'adawati-tool-item' })) });
  });
  app.get('/stream.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.write('A'.repeat(1200));
    res.end('B'.repeat(1200));
  });
  app.get('/pixel.png', (_req, res) => {
    res.setHeader('Content-Type', 'image/png');
    res.end(Buffer.alloc(2048, 7));
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const requestRaw = (pathStr: string, acceptEncoding?: string) =>
    new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer }>((resolve, reject) => {
      const req = http.get(
        `${baseUrl}${pathStr}`,
        { headers: acceptEncoding ? { 'Accept-Encoding': acceptEncoding } : {} },
        (res) => {
          const chunks: Buffer[] = [];
          res.on('data', (c: Buffer) => chunks.push(c));
          res.on('end', () => {
            resolve({
              status: res.statusCode ?? 0,
              headers: res.headers,
              body: Buffer.concat(chunks),
            });
          });
        }
      );
      req.on('error', reject);
    });

  try {
    const small = await requestRaw('/small.json', 'gzip, br');
    assert.equal(small.status, 200);
    assert.equal(small.headers['content-encoding'], undefined);
    assert.equal(small.headers['cache-control'], 'no-store');
    assert.deepEqual(JSON.parse(small.body.toString('utf8')), { ok: true });

    const largeBr = await requestRaw('/large.json', 'gzip, deflate, br');
    assert.equal(largeBr.status, 200);
    assert.equal(largeBr.headers['content-encoding'], 'br');
    assert.match(String(largeBr.headers.vary), /Accept-Encoding/i);
    assert.equal(largeBr.headers['cache-control'], 'no-store');
    const decodedBr = JSON.parse(zlib.brotliDecompressSync(largeBr.body).toString('utf8')) as {
      items: unknown[];
    };
    assert.equal(decodedBr.items.length, 80);

    const largeGzip = await requestRaw('/large.json', 'gzip');
    assert.equal(largeGzip.status, 200);
    assert.equal(largeGzip.headers['content-encoding'], 'gzip');
    const decodedGzip = JSON.parse(zlib.gunzipSync(largeGzip.body).toString('utf8')) as {
      items: unknown[];
    };
    assert.equal(decodedGzip.items.length, 80);

    const streamed = await requestRaw('/stream.txt', 'gzip');
    assert.equal(streamed.status, 200);
    assert.equal(streamed.headers['content-encoding'], 'gzip');
    assert.equal(zlib.gunzipSync(streamed.body).toString('utf8'), 'A'.repeat(1200) + 'B'.repeat(1200));

    const png = await requestRaw('/pixel.png', 'gzip, br');
    assert.equal(png.status, 200);
    assert.equal(png.headers['content-encoding'], undefined);
    assert.equal(png.body.byteLength, 2048);

    // Large static JS file (> 450 KB) via express.static to verify stream backpressure + drain forwarding
    const staticDir = fs.mkdtempSync(path.join('/tmp', 'adawati-comp-'));
    const staticApp = express();
    staticApp.use(compressionMiddleware());
    const bigPayload = 'export const x = "' + 'abc1234567'.repeat(45_000) + '";';
    fs.writeFileSync(path.join(staticDir, 'big-bundle.js'), bigPayload);
    staticApp.use(express.static(staticDir));
    const staticServer = http.createServer(staticApp);
    await new Promise<void>((resolve) => staticServer.listen(0, '127.0.0.1', () => resolve()));
    const staticAddr = staticServer.address();
    assert.ok(staticAddr && typeof staticAddr === 'object');
    try {
      const staticRes = await new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer }>(
        (resolve, reject) => {
          const req = http.get(
            `http://127.0.0.1:${staticAddr.port}/big-bundle.js`,
            { headers: { 'Accept-Encoding': 'br, gzip' } },
            (res) => {
              const chunks: Buffer[] = [];
              res.on('data', (c: Buffer) => chunks.push(c));
              res.on('end', () =>
                resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) })
              );
            }
          );
          req.on('error', reject);
        }
      );
      assert.equal(staticRes.status, 200);
      assert.equal(staticRes.headers['content-encoding'], 'br');
      assert.equal(zlib.brotliDecompressSync(staticRes.body).toString('utf8'), bigPayload);
    } finally {
      await new Promise<void>((resolve, reject) =>
        staticServer.close((err) => (err ? reject(err) : resolve()))
      );
      fs.rmSync(staticDir, { recursive: true, force: true });
    }
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
});

test('Cache-Control rules and dev-mode missing static asset 404 guards behave accurately', () => {
  assert.equal(
    getStaticAssetCacheControl('/assets/index-Vp5Bk21U.js'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticAssetCacheControl('/assets/react-vendor-BTKGLHbJ.js'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticAssetCacheControl('/assets/index-C81ipiU7.css'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticAssetCacheControl('/assets/brand/adawati-logo-light.webp'),
    'public, max-age=86400, stale-while-revalidate=604800'
  );
  assert.equal(
    getStaticAssetCacheControl('/ads.txt'),
    'public, max-age=3600'
  );
  assert.equal(
    getStaticAssetCacheControl('/sitemap.xml'),
    'public, max-age=3600'
  );

  const publicDir = path.resolve('public');
  assert.equal(shouldReturnDevStatic404('GET', '/missing.png', publicDir), true);
  assert.equal(shouldReturnDevStatic404('GET', '/assets/missing-123.js', publicDir), true);
  assert.equal(shouldReturnDevStatic404('GET', '/../package.json', publicDir), true);
  assert.equal(shouldReturnDevStatic404('GET', '/favicon.svg', publicDir), false);
  assert.equal(
    shouldReturnDevStatic404('GET', '/assets/brand/adawati-logo-light.webp', publicDir),
    false
  );
  assert.equal(shouldReturnDevStatic404('GET', '/src/main.tsx', publicDir), false);
  assert.equal(shouldReturnDevStatic404('GET', '/@vite/client', publicDir), false);
  assert.equal(shouldReturnDevStatic404('GET', '/en/tools/temp-mail', publicDir), false);
  assert.equal(shouldReturnDevStatic404('GET', '/en/non-existent-route', publicDir), false);
});

test('Batch 1 pre-launch fixes: x-default points to /en/, unknown root paths return 404, ToolLayout places no ad before H1, and ads.txt has no dummy ID', async () => {
  const template = fs.readFileSync(path.resolve('index.html'), 'utf8');

  for (const lang of SITE_CONFIG.i18n.supported) {
    const homeSeo = await resolveRouteSeo(`/${lang}/`);
    assert.ok(homeSeo);
    assert.equal(homeSeo.statusCode, 200);
    const homeHtml = injectServerSeoHtml(template, homeSeo, 'https://adawati.app');
    assert.match(
      homeHtml,
      /<link rel="alternate" hreflang="x-default" href="https:\/\/adawati\.app\/en\/" \/>/,
      `${lang} homepage x-default should point to /en/`
    );
    const hreflangs = [...homeHtml.matchAll(/hreflang="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(
      hreflangs.length,
      new Set(hreflangs).size,
      `${lang} homepage emitted duplicate hreflang links`
    );
  }

  for (const unknownPath of ['/foo-unknown', '/wp-login.php', '/tools/fake-tool', '/guides/fake-guide']) {
    const res = await resolveRouteSeo(unknownPath);
    assert.ok(res);
    assert.equal(res.statusCode, 404, `${unknownPath} must return HTTP 404`);
    const html = injectServerSeoHtml(template, res, 'https://adawati.app');
    assert.match(html, /<meta name="robots" content="noindex, follow" \/>/);
    assert.doesNotMatch(html, /<link rel="canonical"/);
  }

  for (const legacyPath of ['/tools/qr-generator', '/about', '/guides', '/guides/disposable-email-privacy']) {
    const res = await resolveRouteSeo(legacyPath);
    assert.ok(res);
    assert.equal(res.statusCode, 200, `${legacyPath} should continue resolving cleanly`);
  }

  const adsTxt = fs.readFileSync(path.resolve('public/ads.txt'), 'utf8');
  assert.equal(adsTxt.includes('0000000000000000'), false);
  assert.equal(SITE_CONFIG.ads.enabled, false);

  const toolLayoutSrc = fs.readFileSync(path.resolve('src/components/ToolLayout.tsx'), 'utf8');
  const adIdx = toolLayoutSrc.indexOf('<AdSlot');
  const h1Idx = toolLayoutSrc.indexOf('<h1');
  assert.ok(h1Idx !== -1 && (adIdx === -1 || adIdx > h1Idx), 'AdSlot must not appear before H1 in ToolLayout');
});

test('Batch 2 Contact page enriches copy across all six languages using Adawati identity and configured email', () => {
  for (const lang of SITE_CONFIG.i18n.supported) {
    const locale = JSON.parse(
      fs.readFileSync(path.resolve(`src/i18n/locales/${lang}.json`), 'utf8')
    ) as {
      legal: {
        contact: {
          seoTitle: string;
          seoDescription: string;
          intro: string;
          sections: { heading: string; body: string }[];
        };
      };
    };

    const contact = locale.legal.contact;
    assert.ok(contact.seoTitle.length <= 60, `${lang} contact seoTitle too long`);
    assert.ok(
      contact.seoDescription.length >= 110 && contact.seoDescription.length <= 160,
      `${lang} contact seoDescription out of range (${contact.seoDescription.length})`
    );
    assert.equal(contact.sections.length, 3, `${lang} contact should have 3 structured sections`);
    const combined = `${contact.intro} ${contact.sections.map((s) => `${s.heading} ${s.body}`).join(' ')}`;
    assert.ok(combined.includes('Adawati'), `${lang} contact missing Adawati platform identity`);
    assert.ok(
      combined.includes(SITE_CONFIG.brand.contactEmail),
      `${lang} contact missing configured contact email`
    );
  }
});


