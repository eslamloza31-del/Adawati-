import type { GuideArticle } from './types';

export const guides: GuideArticle[] = [
  {
    topicId: 'disposable-email-privacy',
    slug: 'disposable-email-privacy',
    toolId: 'temp-mail',
    relatedTools: ['password-generator', 'qr-generator'],
    relatedTopics: ['password-entropy-security', 'qr-code-design-printing'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTimeMinutes: 5,
    title: 'How Disposable Email Addresses Protect Your Primary Inbox From Tracking and Spam',
    seoTitle: 'Disposable Email Guide: Stop Spam & Tracking | Adawati',
    seoDescription:
      'Learn how temporary email inboxes isolate one-off sign-ups, reduce data-broker exposure, and protect your real address without creating an account.',
    summary:
      'A practical breakdown of when to use a disposable inbox, how temporary mail domains route verification codes, and which accounts still belong on your real email.',
    keyTakeaways: [
      'Use disposable addresses for one-time downloads, public Wi-Fi portals, and software trials you may never revisit.',
      'Never link banking, healthcare, tax portals, or primary account-recovery credentials to a temporary inbox.',
      'Rotate addresses between untrusted sign-ups so third-party breaches cannot correlate your activity across services.',
    ],
    sections: [
      {
        id: 'why-email-is-an-identifier',
        heading: 'Why your primary email acts as a permanent tracking key',
        paragraphs: [
          'Every time you enter your main personal or work email on a retail form, whitepaper download, or public hotspot portal, that address becomes a stable lookup key. Marketing databases and data brokers match records across sites using the exact same email string.',
          'Even if you unsubscribe later, your original email frequently stays inside backup logs, affiliate lists, or compromised databases. Separating one-off registrations from your everyday inbox stops promotional clutter before it ever arrives.',
        ],
        bullets: [
          'Limits cross-site profiling when testing unfamiliar web services.',
          'Keeps marketing newsletters and automated drip sequences out of work and personal folders.',
          'Reduces the blast radius if a small forum or trial app leaks its user table.',
        ],
      },
      {
        id: 'how-temp-mail-routing-works',
        heading: 'How temporary inbox routing works behind the scenes',
        paragraphs: [
          'Disposable email services maintain live mail exchanger (MX) domains that accept incoming SMTP messages just like a regular provider. When you open a session, the client requests an available domain, registers a randomized mailbox, and receives a scoped session token.',
          'Adawati routes inbox requests through its /api/mailtm server proxy to Mail.tm and polls every 10 seconds inside rate limits so verification links and six-digit confirmation codes appear quickly without reloading the page. When you switch addresses or clear your session, that mailbox is detached from your browser.',
        ],
        tip: 'Keep the Temporary Email tab open until your verification link arrives, because closing a disposable session permanently ends access to that inbox.',
      },
      {
        id: 'safe-vs-unsafe-uses',
        heading: 'When to use a temporary address—and when to avoid it',
        paragraphs: [
          'Temporary addresses are designed for low-stakes verification flows where long-term ownership is unnecessary. They work best for QA testing, previewing newsletters, unlocking single-use coupon codes, or checking how a service behaves before committing your real contact details.',
          'Because disposable mailboxes are ephemeral and cannot be recovered once rotated, any account that holds money, legal records, or two-factor recovery codes must always use an email address you permanently control.',
        ],
        bullets: [
          'Ideal for software sandboxes, staging tests, e-book gates, and guest Wi-Fi logins.',
          'Avoid for banking, government services, cloud storage, or domain registrars.',
          'Pair new long-term accounts with unique credentials created in our Password Generator.',
        ],
      },
      {
        id: 'blocking-remote-trackers',
        heading: 'Reading verification emails without leaking extra metadata',
        paragraphs: [
          'HTML emails often embed tiny transparent tracking pixels that report when a message was opened, along with your IP address and user agent. Viewing messages cleanly inside a sandboxed reader prevents unintended script execution while letting you copy confirmation codes safely.',
          'Always verify the sender domain before clicking links in any disposable inbox, especially if you did not actively request the message moments earlier.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can someone else read messages sent to my temporary address?',
        a: 'Inbox access requires the bearer token generated when the mailbox is created in your browser session. Still, you should never send confidential documents or financial resets to any temporary mailbox.',
      },
      {
        q: 'Why do some websites block certain disposable domains?',
        a: 'Services that require durable identity verification maintain domain blocklists to discourage automated abuse. That is expected for financial or long-term accounts, where your main email or an alias service is appropriate.',
      },
    ],
  },
  {
    topicId: 'qr-code-design-printing',
    slug: 'qr-code-design-printing',
    toolId: 'qr-generator',
    relatedTools: ['image-compressor', 'unit-converter'],
    relatedTopics: ['browser-image-compression', 'unit-conversion-precision'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTimeMinutes: 5,
    title: 'QR Code Sizing, Contrast, and Error Correction: A Practical Print & Screen Guide',
    seoTitle: 'QR Code Design & Printing Guide | Adawati',
    seoDescription:
      'Choose the right QR error correction level, contrast ratio, quiet zone, and PNG or SVG export format so every phone camera scans reliably.',
    summary:
      'Learn why some QR codes fail under dim lighting or glossy lamination, and how error correction, contrast, and quiet margins make codes scan instantly.',
    keyTakeaways: [
      'Keep a crisp dark foreground on a light background; inverted light-on-dark codes fail on many older camera apps.',
      'Preserve an uninterrupted quiet zone (margin) around all four edges of the matrix.',
      'Export SVG for signage and print layouts, or high-resolution PNG (512px–1024px) for slides and social graphics.',
    ],
    sections: [
      {
        id: 'error-correction-levels',
        heading: 'Choosing the right error correction level (L, M, Q, H)',
        paragraphs: [
          'QR codes encode redundant Reed-Solomon error correction blocks alongside your payload so damaged, smudged, or partially covered symbols still decode cleanly. Higher error correction increases module density, meaning each tiny square becomes slightly smaller for the same text length.',
          'Level M (15% recovery) is the sweet spot for digital screens, invoices, and clean business cards. Choose Q (25%) or H (30%) for outdoor stickers, packaging creases, or factory labels exposed to wear.',
        ],
        bullets: [
          'Level L (7%): Cleanest pattern when encoding long URLs on small surfaces.',
          'Level M (15%): Recommended default for websites, menus, and presentations.',
          'Level Q (25%) & H (30%): Best for outdoor posters, folded flyers, and wearable badges.',
        ],
      },
      {
        id: 'contrast-and-quiet-zone',
        heading: 'Why contrast and the quiet zone matter more than color',
        paragraphs: [
          'Camera autofocus relies on clear luminance separation between dark modules and the light canvas behind them. Pairing charcoal or deep navy (#0F172A) against pure white (#FFFFFF) preserves fast recognition while still matching brand guidelines.',
          'Never crop the blank border around a QR code. Scanners depend on a clean quiet zone—typically 2 to 4 modules wide—to locate the three corner alignment squares against surrounding text or photos.',
        ],
        tip: 'Avoid pastel foreground colors or inverted white-on-black styling unless you test across both iOS and Android cameras under dim indoor lighting.',
      },
      {
        id: 'png-vs-svg-export',
        heading: 'When to download PNG vs SVG for print and web',
        paragraphs: [
          'Vector SVG files scale cleanly to poster boards, storefront decals, and PDF brochures with razor-sharp module edges at any print DPI. Raster PNG exports work best for email newsletters, slide decks, messaging apps, and CMS uploads where SVGs are restricted.',
          'When exporting PNGs for high-DPI flyers or packaging, pick 768×768 px or 1024×1024 px rather than upscaling a 256 px bitmap, which introduces blurry anti-aliased edges.',
        ],
      },
      {
        id: 'payload-hygiene',
        heading: 'Keeping URLs, Wi-Fi payloads, and links compact',
        paragraphs: [
          'Shorter strings create larger, simpler squares that scan faster from farther away. Strip unnecessary UTM tracking parameters before encoding a URL, and always double-check SSID names and encryption mode when generating Wi-Fi QR strings (`WIFI:T:WPA;S:Network;P:Secret;;`).',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is the minimum physical print size for a reliable QR code?',
        a: 'For hand-held cards and flyers, keep the printed symbol at least 2 × 2 cm (0.8 × 0.8 in), and scale up proportionally as scanning distance increases.',
      },
      {
        q: 'Does a custom color QR code expire?',
        a: 'No. Standard static QR codes generated in Adawati encode the destination text directly into the pattern with zero intermediary redirect links.',
      },
    ],
  },
  {
    topicId: 'browser-image-compression',
    slug: 'browser-image-compression',
    toolId: 'image-compressor',
    relatedTools: ['qr-generator', 'unit-converter'],
    relatedTopics: ['qr-code-design-printing', 'unit-conversion-precision'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTimeMinutes: 5,
    title: 'WebP, JPEG, and PNG Compared: Compressing Images Locally Without Losing Clarity',
    seoTitle: 'Browser Image Compression Guide: WebP vs JPEG | Adawati',
    seoDescription:
      'Reduce photo file size right inside your browser by choosing the right format, quality setting, and pixel dimensions without uploading private files.',
    summary:
      'Understand how pixel resizing, chroma compression, and format choice (WebP, JPEG, PNG) shrink image payloads dramatically while keeping sharp visual detail.',
    keyTakeaways: [
      'Resizing a 4000 px camera photo down to 1600 px often cuts file size more than lowering compression quality alone.',
      'Choose WebP for modern web pages, JPEG for universal photo compatibility, and PNG only when crisp transparency or pixel graphics require it.',
      'Local HTML5 Canvas encoding keeps sensitive IDs, receipts, and client drafts completely off external servers.',
    ],
    sections: [
      {
        id: 'why-dimensions-come-first',
        heading: 'Why pixel dimensions multiply file size faster than quality sliders',
        paragraphs: [
          'Modern smartphone cameras shoot 12-to-48-megapixel images (4000 × 3000 px or larger), whereas most blog articles, e-commerce cards, and email attachments display at 800 px to 1600 px wide. Doubling image width and height quadruples total pixel count.',
          'Before dropping quality aggressively, cap the maximum width to match your layout container. Cutting width in half lets you keep quality between 78% and 85% while reducing payload by 70% to 90%.',
        ],
      },
      {
        id: 'webp-jpeg-png-guide',
        heading: 'Choosing between WebP, JPEG, and PNG',
        paragraphs: [
          'Each image encoder optimizes for a different kind of visual data. Using PNG for a complex landscape photograph produces huge files because lossless compression tries to preserve every sensor grain pixel.',
        ],
        bullets: [
          'WebP: Best all-around web format, typically 25%–35% smaller than JPEG at comparable visual sharpness and supports transparency.',
          'JPEG: Universal compatibility across legacy email clients, government upload portals, and PDF forms.',
          'PNG: Ideal for UI screenshots, sharp diagrams, logos, and images requiring clean alpha transparency.',
        ],
      },
      {
        id: 'visual-quality-sweet-spots',
        heading: 'Finding the visual quality sweet spot (75%–85%)',
        paragraphs: [
          'Between 75% and 85% quality, modern encoders discard high-frequency noise that the human eye barely notices while preserving edges, skin tones, and typography. Below 60%, JPEG compression blocks become visible around sharp text and flat skies.',
          'Always compare the compressed byte count against the original: if an already-optimized PNG grows larger after re-encoding, switching to WebP or lowering max width usually resolves it.',
        ],
        tip: 'For product listings and portfolio galleries, compress to WebP at 80% quality with a 1600 px max width for fast Core Web Vitals and crisp Retina rendering.',
      },
      {
        id: 'client-side-privacy',
        heading: 'Why in-browser Canvas compression protects sensitive documents',
        paragraphs: [
          'Many online compressors upload your passport scans, signed contracts, or unpublished product shots to remote cloud buckets before returning a file. Adawati draws and re-encodes your image exclusively inside your device memory using standard browser Canvas APIs, ensuring nothing leaves your computer or phone.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why can compressing an already small PNG sometimes keep savings near 0%?',
        a: 'Lossless PNG encoders cannot drop fine pixel detail without changing format. Switching output format to WebP or JPEG usually unlocks major size reductions.',
      },
      {
        q: 'Does in-browser compression strip camera EXIF metadata?',
        a: 'Yes. Re-encoding pixels onto an HTML5 Canvas outputs a clean pixel image without embedded GPS coordinates or camera serial metadata.',
      },
    ],
  },
  {
    topicId: 'password-entropy-security',
    slug: 'password-entropy-security',
    toolId: 'password-generator',
    relatedTools: ['temp-mail', 'word-counter'],
    relatedTopics: ['disposable-email-privacy', 'writing-readability-word-count'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTimeMinutes: 5,
    title: 'Password Entropy Explained: Why Length Beats Predictable Complexity',
    seoTitle: 'Password Entropy & Security Guide | Adawati',
    seoDescription:
      'Understand password entropy in bits, why Web Crypto randomness beats human patterns, and how to balance length with readability when typing manually.',
    summary:
      'See how character pool size and password length combine into cryptographic entropy bits, and why true browser randomness prevents dictionary attacks.',
    keyTakeaways: [
      'Adding 4 extra random characters increases search space exponentially faster than swapping "a" for "@".',
      'Always use cryptographic randomness (`crypto.getRandomValues`) rather than predictable pseudo-random math.',
      'Use unique passwords per service—never reuse credentials across sites, even with small suffix tweaks.',
    ],
    sections: [
      {
        id: 'what-is-entropy',
        heading: 'What password entropy actually measures',
        paragraphs: [
          'Password entropy measures unpredictability in bits, calculated from the size of the character pool raised to the power of password length: `length × log2(poolSize)`. Each additional bit doubles the average number of guesses an offline brute-force rig must attempt.',
          'A 16-character password drawn from uppercase, lowercase, numbers, and symbols (roughly 90 characters) delivers over 100 bits of entropy, placing it far beyond practical guessing even with modern GPU clusters.',
        ],
        bullets: [
          'Under 45 bits: Vulnerable to fast offline guessing—suitable only for temporary PINs.',
          '45–64 bits: Fair for low-risk local accounts, especially paired with rate limiting.',
          '65+ bits: Strong protection for email, cloud backups, banking, and admin panels.',
        ],
      },
      {
        id: 'length-vs-predictable-substitutions',
        heading: 'Why "P@ssw0rd2026!" fails against modern cracking rules',
        paragraphs: [
          'Human brains follow predictable patterns: capitalizing the first letter, replacing "E" with "3", and appending a year or exclamation mark at the end. Modern password-cracking rule engines test common leetspeak substitutions automatically within seconds.',
          'True strength comes from uniform randomness combined with generous length—aim for at least 14 to 16 characters for important logins.',
        ],
      },
      {
        id: 'web-crypto-randomness',
        heading: 'Why Web Crypto (`crypto.getRandomValues`) matters',
        paragraphs: [
          'Standard JavaScript `Math.random()` is optimized for graphics and simulations, not security. Adawati uses the browser Web Crypto API (`window.crypto.getRandomValues`) with rejection sampling so every symbol in your password has an equal probability and never passes over the internet.',
        ],
        tip: 'Turn on "Exclude ambiguous characters" (`0/O`, `1/l/I`) when generating Wi-Fi keys or passwords you need to type manually on a TV or phone.',
      },
      {
        id: 'password-hygiene-workflow',
        heading: 'Practical rules for everyday account protection',
        paragraphs: [
          'Even an uncrackable 24-character password fails if you reuse it on two websites and the smaller site suffers a database leak. Store distinct generated passwords in a reputable password manager, enable hardware or authenticator-app 2FA where available, and keep recovery codes offline.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Adawati save or transmit generated passwords?',
        a: 'No. Generation happens purely in memory on your device. Session history disappears as soon as you clear it or reload the tab.',
      },
      {
        q: 'Should I always enable symbols?',
        a: 'Enable symbols whenever a website permits them. If an older portal rejects punctuation, increase length to 18–20 alphanumeric characters instead.',
      },
    ],
  },
  {
    topicId: 'writing-readability-word-count',
    slug: 'writing-readability-word-count',
    toolId: 'word-counter',
    relatedTools: ['unit-converter', 'password-generator'],
    relatedTopics: ['unit-conversion-precision', 'password-entropy-security'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTimeMinutes: 4,
    title: 'Word Count, Character Limits, and Readability Benchmarks for Web & Multilingual Writing',
    seoTitle: 'Word Count & Web Readability Guide | Adawati',
    seoDescription:
      'Understand character limits with and without spaces, how Arabic and English words count cleanly, and how reading time affects editorial engagement.',
    summary:
      'A clear editorial guide to hitting platform character limits, pacing sentences for screen reading, and calculating accurate reading and speaking times.',
    keyTakeaways: [
      'Keep page titles under 60 characters and meta descriptions between 120 and 160 characters for clean search snippets.',
      'Separate character count with spaces from without spaces when preparing translation briefs or SMS alerts.',
      'Shorten overly long sentences and scan top repeated words to eliminate accidental repetition.',
    ],
    sections: [
      {
        id: 'chars-with-vs-without-spaces',
        heading: 'Characters with spaces vs. without spaces: when each metric matters',
        paragraphs: [
          'Social platforms, SMS gateways, and SEO meta fields enforce strict byte or character budgets that count every space and punctuation mark. By contrast, academic abstracts, localization invoices, and typing benchmarks frequently rely on word count or characters without spaces.',
          'Checking both numbers simultaneously helps editors stay cleanly inside UI card constraints without trimming meaning at the last minute.',
        ],
        bullets: [
          'Search titles: 50–60 characters with spaces.',
          'Search meta descriptions: 120–160 characters with spaces.',
          'Typical speaking pace: ~130 words per minute for clear presentations.',
        ],
      },
      {
        id: 'multilingual-tokenization',
        heading: 'Handling English, Latin scripts, and Arabic text accurately',
        paragraphs: [
          'Naive regular-expression counters written only for ASCII letters break on accented Latin characters (`é`, `ğ`, `ñ`) or Arabic script, sometimes splitting a single Arabic word into broken fragments around diacritics or hyphens.',
          'Adawati uses Unicode-aware whitespace and letter boundaries so Arabic, Turkish, French, Spanish, Indonesian, and English drafts count cleanly without inflating totals.',
        ],
      },
      {
        id: 'reading-time-and-pacing',
        heading: 'Using reading time and top keywords to tighten drafts',
        paragraphs: [
          'Most adults read screen prose comfortably at around 200 words per minute, slower for dense technical tutorials. Monitoring sentence count alongside word count reveals when paragraphs stretch into walls of text.',
          'Scanning the top-keywords table highlights overused filler phrases so you can replace vague repetition with clearer verbs and concrete examples.',
        ],
        tip: 'Aim for 15 to 22 words per sentence on average when writing mobile-friendly guides, mixing concise statements with occasional detailed explanations.',
      },
    ],
    faqs: [
      {
        q: 'Why do different word processors sometimes disagree by 1 or 2 words?',
        a: 'Tools handle hyphenated terms, standalone numbers, and em-dashes slightly differently. Whitespace-delimited Unicode word counting gives the most consistent baseline across web editors.',
      },
      {
        q: 'Is pasted draft text stored anywhere?',
        a: 'No. Text analysis executes live inside your browser tab with zero server requests.',
      },
    ],
  },
  {
    topicId: 'unit-conversion-precision',
    slug: 'unit-conversion-precision',
    toolId: 'unit-converter',
    relatedTools: ['image-compressor', 'word-counter'],
    relatedTopics: ['browser-image-compression', 'writing-readability-word-count'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-11',
    readingTimeMinutes: 4,
    title: 'Avoiding Unit Conversion Errors Across Metric, Imperial, Temperature, and Binary Data',
    seoTitle: 'Unit Conversion & Data Size Precision Guide | Adawati',
    seoDescription:
      'Prevent costly conversion mistakes between metric and imperial measurements, temperature offsets, and decimal vs binary storage units.',
    summary:
      'Learn why temperature scales require offset math, how storage GB differs from GiB, and how exact pivot factors prevent rounding drift.',
    keyTakeaways: [
      'Always convert via a high-precision base unit (meter, kilogram, Kelvin) rather than chaining rounded intermediate steps.',
      'Remember that drive manufacturers advertise decimal GB (10^9 bytes), while operating systems often report binary GiB (2^30 bytes).',
      'Temperature scales do not share a zero point, so ratios alone fail without adding or subtracting offsets.',
    ],
    sections: [
      {
        id: 'metric-imperial-exact-factors',
        heading: 'Using exact international conversion definitions',
        paragraphs: [
          'Modern imperial units are legally defined directly in terms of SI metric standards: 1 inch equals exactly 25.4 millimeters, and 1 international avoirdupois pound equals exactly 0.45359237 kilograms. Using truncated shortcuts like "multiply miles by 1.6" introduces compounding drift on larger engineering figures.',
          'Adawati anchors every category to a single canonical SI base unit before scaling to your target unit, ensuring reversible results whether you convert forward or swap units.',
        ],
      },
      {
        id: 'binary-vs-decimal-storage',
        heading: 'Why a 500 GB drive shows ~465 GiB on your computer',
        paragraphs: [
          'One of the most frequent everyday unit confusions involves digital storage. Hardware makers label SSDs and SD cards using base-10 SI prefixes (`1 GB = 1,000,000,000 bytes`), whereas operating systems historically measured memory in base-2 powers (`1 GiB = 1,073,741,824 bytes`).',
          'Converting between decimal MB/GB and binary MiB/GiB in our Data category clarifies upload limits, cloud quotas, and real disk capacity immediately.',
        ],
        bullets: [
          '1 Kilobyte (KB) = 1,000 bytes vs 1 Kibibyte (KiB) = 1,024 bytes.',
          '1 Gigabyte (GB) = 1,000^3 bytes vs 1 Gibibyte (GiB) = 1,024^3 bytes (~7.4% larger).',
          'Keep Mbps (megabits per second) distinct from MB/s (megabytes per second: divide Mbps by 8).',
        ],
      },
      {
        id: 'temperature-offsets',
        heading: 'Why temperature scales cannot be multiplied directly',
        paragraphs: [
          'Zero meters equals zero feet, so length converts purely by multiplication. Temperature scales, however, start at different reference points: 0 °C is water freezing, 32 °F is freezing in Fahrenheit, and 0 K represents absolute zero (-273.15 °C).',
          'That is why converting 20 °C to Fahrenheit requires multiplying by 9/5 and adding 32 (68 °F), and why negative temperatures cross equality at -40 °C = -40 °F.',
        ],
        tip: 'Use the swap button inside the Unit Converter whenever double-checking baking, lab, or international shipping measurements in reverse.',
      },
    ],
    faqs: [
      {
        q: 'Which gallon standard does the volume converter use?',
        a: 'It uses the standard US liquid gallon (3.785411784 liters) alongside liters, milliliters, cups, and fluid ounces.',
      },
      {
        q: 'How many decimal places are preserved?',
        a: 'Internal math runs in full double-precision floating point and formats output cleanly up to 7 significant fractional digits without trailing zeros.',
      },
    ],
  },
];
