import type { LocaleDictionary } from '../i18n/types';

export interface LeafEntry {
  path: string;
  value: unknown;
}

/**
 * Recursively extracts structural key paths (normalizing array indices to `[]`)
 * and all leaf values for cross-locale parity and emptiness checks.
 */
export function inspectLocaleStructure(
  node: unknown,
  prefix = ''
): { structureKeys: string[]; leaves: LeafEntry[] } {
  const structureSet = new Set<string>();
  const leaves: LeafEntry[] = [];

  function walk(value: unknown, currentPath: string, structuralPath: string) {
    if (Array.isArray(value)) {
      structureSet.add(`${structuralPath}[]`);
      if (value.length === 0) {
        leaves.push({ path: currentPath, value: [] });
        return;
      }
      value.forEach((item, index) => {
        walk(item, `${currentPath}[${index}]`, `${structuralPath}[]`);
      });
      return;
    }

    if (value !== null && typeof value === 'object') {
      const keys = Object.keys(value as Record<string, unknown>).sort();
      if (structuralPath) {
        structureSet.add(structuralPath);
      }
      for (const key of keys) {
        const nextCurrent = currentPath ? `${currentPath}.${key}` : key;
        const nextStructural = structuralPath ? `${structuralPath}.${key}` : key;
        walk((value as Record<string, unknown>)[key], nextCurrent, nextStructural);
      }
      return;
    }

    structureSet.add(structuralPath);
    leaves.push({ path: currentPath, value });
  }

  walk(node, prefix, prefix);

  return {
    structureKeys: Array.from(structureSet).sort(),
    leaves,
  };
}

/**
 * Compares two sorted structural key lists and returns missing and extra keys
 * relative to the baseline locale.
 */
export function diffStructureKeys(
  baselineKeys: readonly string[],
  candidateKeys: readonly string[]
): { missing: string[]; extra: string[] } {
  const baseSet = new Set(baselineKeys);
  const candSet = new Set(candidateKeys);
  const missing = baselineKeys.filter((key) => !candSet.has(key));
  const extra = candidateKeys.filter((key) => !baseSet.has(key));
  return { missing, extra };
}

/**
 * Returns every leaf path whose value is not a non-empty, non-whitespace string
 * (or is an empty array).
 */
export function findEmptyTranslationLeaves(leaves: readonly LeafEntry[]): string[] {
  const invalid: string[] = [];
  for (const leaf of leaves) {
    if (typeof leaf.value !== 'string' || leaf.value.trim().length === 0) {
      invalid.push(leaf.path);
    }
  }
  return invalid;
}

/**
 * Resolves a dot-separated key path against a locale object.
 */
export function getNestedTranslationValue(locale: unknown, keyPath: string): unknown {
  const segments = keyPath.split('.');
  let current: unknown = locale;
  for (const segment of segments) {
    if (current === null || typeof current !== 'object' || !(segment in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Validates that a parsed JSON locale matches the TypeScript LocaleDictionary contract.
 * Returns a list of structural/type mismatches (empty array means fully compatible).
 */
export function validateLocaleDictionaryContract(raw: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(raw)) {
    return ['Root locale payload must be an object'];
  }

  const dict = raw as Partial<LocaleDictionary>;

  const requireStrings = (sectionName: string, obj: unknown, keys: readonly string[]) => {
    if (!isRecord(obj)) {
      errors.push(`${sectionName} must be an object`);
      return;
    }
    for (const key of keys) {
      if (!isNonEmptyString(obj[key])) {
        errors.push(`${sectionName}.${key} must be a non-empty string`);
      }
    }
  };

  requireStrings('meta', dict.meta, [
    'brandName',
    'brandTagline',
    'homeTitle',
    'homeDescription',
    'ogSiteName',
    'skipToContent',
    'notFoundTitle',
    'notFoundDesc',
    'notFoundBack',
  ]);

  requireStrings('nav', dict.nav, [
    'home',
    'tools',
    'guides',
    'about',
    'contact',
    'searchPlaceholder',
    'openMenu',
    'closeMenu',
    'languageLabel',
    'themeLight',
    'themeDark',
    'mainNavLabel',
  ]);

  requireStrings('hero', dict.hero, [
    'title',
    'subtitle',
    'searchPlaceholder',
    'clearSearch',
    'noResultsTitle',
    'noResultsDesc',
    'popularLabel',
    'browseAll',
  ]);

  requireStrings('categories', dict.categories, ['all', 'privacy', 'media', 'text', 'utilities']);

  requireStrings('ads', dict.ads, ['label', 'placeholderTitle', 'placeholderDesc']);

  requireStrings('toolCommon', dict.toolCommon, [
    'guideTitle',
    'faqTitle',
    'relatedTitle',
    'copy',
    'copied',
    'download',
    'reset',
    'clear',
    'backToTools',
    'loadingTool',
    'privacyNote',
    'errorGeneric',
    'retry',
    'breadcrumbHome',
    'breadcrumbLabel',
    'educationalGuidesTitle',
    'readGuide',
    'minutesRead',
  ]);

  requireStrings('guidesPage', dict.guidesPage, [
    'seoTitle',
    'seoDescription',
    'title',
    'subtitle',
    'filterAll',
    'minutesRead',
    'readArticle',
    'keyTakeawaysTitle',
    'tocTitle',
    'tryToolTitle',
    'tryToolButton',
    'relatedGuidesTitle',
    'relatedToolsTitle',
    'faqTitle',
    'publishedLabel',
    'updatedLabel',
    'backToGuides',
    'notFoundTitle',
    'notFoundDesc',
  ]);

  requireStrings('contactForm', dict.contactForm, [
    'title',
    'nameLabel',
    'namePlaceholder',
    'emailLabel',
    'emailPlaceholder',
    'subjectLabel',
    'subjectPlaceholder',
    'messageLabel',
    'messagePlaceholder',
    'submitButton',
    'submittingButton',
    'successTitle',
    'successDesc',
    'sendAnother',
    'errorRequired',
    'errorEmail',
    'errorTooShort',
    'errorTooLong',
    'errorRateLimit',
    'errorUnavailable',
    'errorSendFailed',
    'directEmailLabel',
  ]);

  requireStrings('cookiesBanner', dict.cookiesBanner, [
    'title',
    'message',
    'acceptAll',
    'rejectOptional',
    'customize',
    'savePreferences',
    'modalTitle',
    'necessaryTitle',
    'necessaryDesc',
    'analyticsTitle',
    'analyticsDesc',
    'adsTitle',
    'adsDesc',
    'alwaysActive',
    'manageLink',
  ]);

  requireStrings('footer', dict.footer, [
    'description',
    'toolsHeading',
    'legalHeading',
    'languagesHeading',
    'copyright',
    'privacySummary',
    'sitemapLabel',
    'adsTxtLabel',
  ]);

  const checkArrayOfPairs = (label: string, arr: unknown, k1: string, k2: string) => {
    if (!Array.isArray(arr) || arr.length === 0) {
      errors.push(`${label} must be a non-empty array`);
      return;
    }
    arr.forEach((item, index) => {
      requireStrings(`${label}[${index}]`, item, [k1, k2]);
    });
  };

  if (isRecord(dict.home)) {
    requireStrings('home', dict.home, [
      'toolsSectionTitle',
      'toolsSectionSubtitle',
      'openTool',
      'whyTitle',
      'whySubtitle',
      'privacyTitle',
      'privacySubtitle',
      'faqTitle',
      'faqSubtitle',
      'resultsCountLabel',
    ]);
    checkArrayOfPairs('home.whyItems', dict.home.whyItems, 'title', 'description');
    checkArrayOfPairs('home.privacyItems', dict.home.privacyItems, 'title', 'description');
    checkArrayOfPairs('home.faqItems', dict.home.faqItems, 'q', 'a');
  } else {
    errors.push('home must be an object');
  }

  if (isRecord(dict.tools)) {
    const toolUiRequirements: Record<keyof LocaleDictionary['tools'], readonly string[]> = {
      'temp-mail': [
        'addressLabel',
        'copyAddress',
        'newAddress',
        'refreshNow',
        'autoRefreshNote',
        'nextRefreshIn',
        'seconds',
        'creatingAccount',
        'inboxTitle',
        'inboxEmptyTitle',
        'inboxEmptyDesc',
        'fromLabel',
        'subjectLabel',
        'receivedLabel',
        'noSubject',
        'selectMessagePrompt',
        'backToInbox',
        'deleteAccountNotice',
        'rateLimitError',
        'networkError',
        'poweredBy',
        'domainLabel',
        'loadingMessage',
        'htmlViewLabel',
        'textViewLabel',
        'attachmentsLabel',
      ],
      'qr-generator': [
        'inputLabel',
        'inputPlaceholder',
        'sizeLabel',
        'errorCorrectionLabel',
        'ecLow',
        'ecMedium',
        'ecQuartile',
        'ecHigh',
        'fgColorLabel',
        'bgColorLabel',
        'marginLabel',
        'previewLabel',
        'downloadPng',
        'downloadSvg',
        'emptyWarning',
        'presetUrl',
        'presetWifi',
        'presetEmail',
        'capacityError',
        'encodeError',
      ],
      'image-compressor': [
        'dropzoneTitle',
        'dropzoneSubtitle',
        'selectFileButton',
        'supportedFormats',
        'qualityLabel',
        'maxWidthLabel',
        'outputFormatLabel',
        'formatAuto',
        'formatJpeg',
        'formatWebp',
        'formatPng',
        'originalLabel',
        'compressedLabel',
        'savedLabel',
        'dimensionsLabel',
        'compressing',
        'downloadCompressed',
        'compressAnother',
        'invalidFileError',
        'noSavingsNote',
        'privacyBadge',
      ],
      'password-generator': [
        'generatedLabel',
        'generateButton',
        'lengthLabel',
        'uppercaseLabel',
        'lowercaseLabel',
        'numbersLabel',
        'symbolsLabel',
        'excludeAmbiguousLabel',
        'strengthLabel',
        'strengthWeak',
        'strengthFair',
        'strengthGood',
        'strengthStrong',
        'entropyLabel',
        'bitsUnit',
        'noCharsetWarning',
        'recentHistoryTitle',
      ],
      'word-counter': [
        'inputLabel',
        'inputPlaceholder',
        'pasteSample',
        'sampleText',
        'wordsLabel',
        'charactersLabel',
        'charsNoSpacesLabel',
        'sentencesLabel',
        'paragraphsLabel',
        'linesLabel',
        'readingTimeLabel',
        'speakingTimeLabel',
        'minutesUnit',
        'secondsUnit',
        'topKeywordsTitle',
        'occurrencesLabel',
      ],
      'unit-converter': [
        'categoryLabel',
        'valueLabel',
        'fromLabel',
        'toLabel',
        'swapLabel',
        'resultLabel',
        'formulaLabel',
        'invalidNumber',
      ],
    };

    for (const toolId of Object.keys(toolUiRequirements) as (keyof LocaleDictionary['tools'])[]) {
      const tool = dict.tools[toolId];
      requireStrings(`tools.${toolId}`, tool, ['name', 'shortDesc', 'seoTitle', 'seoDescription']);
      if (isRecord(tool)) {
        checkArrayOfPairs(`tools.${toolId}.guide`, tool.guide, 'heading', 'body');
        checkArrayOfPairs(`tools.${toolId}.faqs`, tool.faqs, 'q', 'a');
        requireStrings(`tools.${toolId}.ui`, tool.ui, toolUiRequirements[toolId]);

        if (toolId === 'unit-converter' && isRecord(tool.ui)) {
          requireStrings('tools.unit-converter.ui.categories', tool.ui.categories, [
            'length',
            'weight',
            'temperature',
            'volume',
            'data',
            'speed',
            'area',
            'time',
          ]);
          if (!isRecord(tool.ui.units) || Object.keys(tool.ui.units).length === 0) {
            errors.push('tools.unit-converter.ui.units must be a non-empty record');
          }
        }
      }
    }
  } else {
    errors.push('tools must be an object');
  }

  if (isRecord(dict.legal)) {
    for (const slug of ['about', 'privacy', 'terms', 'contact', 'cookies'] as const) {
      const legalPage = dict.legal[slug];
      requireStrings(`legal.${slug}`, legalPage, [
        'title',
        'seoTitle',
        'seoDescription',
        'lastUpdated',
        'intro',
      ]);
      if (isRecord(legalPage)) {
        checkArrayOfPairs(`legal.${slug}.sections`, legalPage.sections, 'heading', 'body');
      }
    }
  } else {
    errors.push('legal must be an object');
  }

  return errors;
}
