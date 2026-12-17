import type { LegalSlug, ToolCategory, ToolSlug } from '../config/site';

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolGuideSection {
  heading: string;
  body: string;
}

export interface ToolLocaleBase {
  name: string;
  shortDesc: string;
  seoTitle: string;
  seoDescription: string;
  guide: ToolGuideSection[];
  faqs: ToolFaq[];
}

export interface TempMailUi {
  addressLabel: string;
  copyAddress: string;
  newAddress: string;
  refreshNow: string;
  autoRefreshNote: string;
  nextRefreshIn: string;
  seconds: string;
  creatingAccount: string;
  inboxTitle: string;
  inboxEmptyTitle: string;
  inboxEmptyDesc: string;
  fromLabel: string;
  subjectLabel: string;
  receivedLabel: string;
  noSubject: string;
  selectMessagePrompt: string;
  backToInbox: string;
  deleteAccountNotice: string;
  rateLimitError: string;
  networkError: string;
  poweredBy: string;
  domainLabel: string;
  loadingMessage: string;
  htmlViewLabel: string;
  textViewLabel: string;
  attachmentsLabel: string;
}

export interface QrGeneratorUi {
  inputLabel: string;
  inputPlaceholder: string;
  sizeLabel: string;
  errorCorrectionLabel: string;
  ecLow: string;
  ecMedium: string;
  ecQuartile: string;
  ecHigh: string;
  fgColorLabel: string;
  bgColorLabel: string;
  marginLabel: string;
  previewLabel: string;
  downloadPng: string;
  downloadSvg: string;
  emptyWarning: string;
  presetUrl: string;
  presetWifi: string;
  presetEmail: string;
  capacityError: string;
  encodeError: string;
}

export interface ImageCompressorUi {
  dropzoneTitle: string;
  dropzoneSubtitle: string;
  selectFileButton: string;
  supportedFormats: string;
  qualityLabel: string;
  maxWidthLabel: string;
  outputFormatLabel: string;
  formatAuto: string;
  formatJpeg: string;
  formatWebp: string;
  formatPng: string;
  originalLabel: string;
  compressedLabel: string;
  savedLabel: string;
  dimensionsLabel: string;
  compressing: string;
  downloadCompressed: string;
  compressAnother: string;
  invalidFileError: string;
  noSavingsNote: string;
  privacyBadge: string;
}

export interface PasswordGeneratorUi {
  generatedLabel: string;
  generateButton: string;
  lengthLabel: string;
  uppercaseLabel: string;
  lowercaseLabel: string;
  numbersLabel: string;
  symbolsLabel: string;
  excludeAmbiguousLabel: string;
  strengthLabel: string;
  strengthWeak: string;
  strengthFair: string;
  strengthGood: string;
  strengthStrong: string;
  entropyLabel: string;
  bitsUnit: string;
  noCharsetWarning: string;
  recentHistoryTitle: string;
}

export interface WordCounterUi {
  inputLabel: string;
  inputPlaceholder: string;
  pasteSample: string;
  sampleText: string;
  wordsLabel: string;
  charactersLabel: string;
  charsNoSpacesLabel: string;
  sentencesLabel: string;
  paragraphsLabel: string;
  linesLabel: string;
  readingTimeLabel: string;
  speakingTimeLabel: string;
  minutesUnit: string;
  secondsUnit: string;
  topKeywordsTitle: string;
  occurrencesLabel: string;
}

export interface UnitConverterUi {
  categoryLabel: string;
  valueLabel: string;
  fromLabel: string;
  toLabel: string;
  swapLabel: string;
  resultLabel: string;
  formulaLabel: string;
  invalidNumber: string;
  categories: {
    length: string;
    weight: string;
    temperature: string;
    volume: string;
    data: string;
    speed: string;
    area: string;
    time: string;
  };
  units: Record<string, string>;
}

export interface LegalPageContent {
  title: string;
  seoTitle: string;
  seoDescription: string;
  lastUpdated: string;
  intro: string;
  sections: { heading: string; body: string }[];
}

export interface LocaleDictionary {
  meta: {
    brandName: string;
    brandTagline: string;
    homeTitle: string;
    homeDescription: string;
    ogSiteName: string;
    skipToContent: string;
    notFoundTitle: string;
    notFoundDesc: string;
    notFoundBack: string;
  };
  nav: {
    home: string;
    tools: string;
    guides: string;
    about: string;
    contact: string;
    searchPlaceholder: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
    themeLight: string;
    themeDark: string;
    mainNavLabel: string;
  };
  hero: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    clearSearch: string;
    noResultsTitle: string;
    noResultsDesc: string;
    popularLabel: string;
    browseAll: string;
  };
  categories: Record<'all' | ToolCategory, string>;
  home: {
    toolsSectionTitle: string;
    toolsSectionSubtitle: string;
    openTool: string;
    whyTitle: string;
    whySubtitle: string;
    whyItems: { title: string; description: string }[];
    privacyTitle: string;
    privacySubtitle: string;
    privacyItems: { title: string; description: string }[];
    faqTitle: string;
    faqSubtitle: string;
    faqItems: ToolFaq[];
    resultsCountLabel: string;
  };
  ads: {
    label: string;
    placeholderTitle: string;
    placeholderDesc: string;
  };
  toolCommon: {
    guideTitle: string;
    faqTitle: string;
    relatedTitle: string;
    copy: string;
    copied: string;
    download: string;
    reset: string;
    clear: string;
    backToTools: string;
    loadingTool: string;
    privacyNote: string;
    errorGeneric: string;
    retry: string;
    breadcrumbHome: string;
    breadcrumbLabel: string;
    educationalGuidesTitle: string;
    readGuide: string;
    minutesRead: string;
  };
  guidesPage: {
    seoTitle: string;
    seoDescription: string;
    title: string;
    subtitle: string;
    filterAll: string;
    minutesRead: string;
    readArticle: string;
    keyTakeawaysTitle: string;
    tocTitle: string;
    tryToolTitle: string;
    tryToolButton: string;
    relatedGuidesTitle: string;
    relatedToolsTitle: string;
    faqTitle: string;
    publishedLabel: string;
    updatedLabel: string;
    backToGuides: string;
    notFoundTitle: string;
    notFoundDesc: string;
  };
  tools: {
    'temp-mail': ToolLocaleBase & { ui: TempMailUi };
    'qr-generator': ToolLocaleBase & { ui: QrGeneratorUi };
    'image-compressor': ToolLocaleBase & { ui: ImageCompressorUi };
    'password-generator': ToolLocaleBase & { ui: PasswordGeneratorUi };
    'word-counter': ToolLocaleBase & { ui: WordCounterUi };
    'unit-converter': ToolLocaleBase & { ui: UnitConverterUi };
  };
  legal: Record<LegalSlug, LegalPageContent>;
  contactForm: {
    title: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitButton: string;
    submittingButton: string;
    successTitle: string;
    successDesc: string;
    sendAnother: string;
    errorRequired: string;
    errorEmail: string;
    errorTooShort: string;
    errorTooLong: string;
    errorRateLimit: string;
    errorUnavailable: string;
    errorSendFailed: string;
    directEmailLabel: string;
  };
  cookiesBanner: {
    title: string;
    message: string;
    acceptAll: string;
    rejectOptional: string;
    customize: string;
    savePreferences: string;
    modalTitle: string;
    necessaryTitle: string;
    necessaryDesc: string;
    analyticsTitle: string;
    analyticsDesc: string;
    adsTitle: string;
    adsDesc: string;
    alwaysActive: string;
    manageLink: string;
  };
  footer: {
    description: string;
    toolsHeading: string;
    legalHeading: string;
    languagesHeading: string;
    copyright: string;
    privacySummary: string;
    sitemapLabel: string;
    adsTxtLabel: string;
  };
}
