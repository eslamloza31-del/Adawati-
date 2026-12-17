import type { GuideArticle } from './types';

export const guides: GuideArticle[] = [
  {
    topicId: 'disposable-email-privacy',
    slug: 'disposable-email-privacy',
    toolId: 'temp-mail',
    relatedTools: ['password-generator', 'qr-generator'],
    relatedTopics: ['password-entropy-security', 'qr-code-design-printing'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Geçici E-posta Ana Gelen Kutunuzu Spam ve Takibe Karşı Nasıl Korur?',
    seoTitle: 'Geçici E-posta ve Gizlilik Rehberi | Adawati',
    seoDescription:
      'Tek seferlik kayıtlarda geçici e-posta kullanmanın avantajlarını, doğrulama kodlarının nasıl iletildiğini ve kaçınılması gereken hesapları öğrenin.',
    summary:
      'Tek seferlik kayıtları iş veya kişisel e-posta adresinizden ayırma, doğrulama kodlarının teknik iletimi ve kalıcı adres gerektiren hesapları ayırt etme rehberi.',
    keyTakeaways: [
      'Tek seferlik indirmeler, halka açık Wi-Fi portalları ve deneme sürümleri için geçici adres kullanın.',
      'Bankacılık, resmî kurumlar veya ana hesap kurtarma işlemlerini asla geçici posta kutusuna bağlamayın.',
      'Güvenmediğiniz kayıtlar arasında adresi yenileyerek siteler arası veri eşleştirmesini zorlaştırın.',
    ],
    sections: [
      {
        id: 'why-email-is-an-identifier',
        heading: 'Ana e-postanız neden kalıcı bir takip anahtarına dönüşür?',
        paragraphs: [
          'Bir alışveriş formuna, belge indirme sayfasına veya ortak Wi-Fi girişine kişisel adresinizi her yazdığınızda bu e-posta farklı platformların kayıtlarını eşleştiren sabit bir kimlik anahtarına dönüşür.',
          'Abonelikten çıksanız bile adres eski yedeklerde veya iş ortağı listelerinde kalabilir. Tek seferlik kayıtları geçici bir gelen kutusuna ayırmak gereksiz reklamları baştan durdurur.',
        ],
        bullets: [
          'Yeni web servislerini denerken reklam profillemesini sınırlar.',
          'İş ve kişisel gelen kutularınızı otomatik tanıtım iletilerinden uzak tutar.',
          'Küçük bir deneme sitesinde veri sızıntısı yaşandığında etki alanını küçültür.',
        ],
      },
      {
        id: 'how-temp-mail-routing-works',
        heading: 'Geçici posta kutusunun arka plandaki çalışma mantığı',
        paragraphs: [
          'Geçici e-posta sistemleri geleneksel sağlayıcılar gibi SMTP iletilerini kabul eden etkin MX alan adları işletir. Aracı açtığınızda rastgele bir adres oluşturulur ve tarayıcı oturumu için geçici bir erişim belirteci tanımlanır.',
          'Adawati, istekleri /api/mailtm sunucu ara noktası üzerinden Mail.tm servisine yönlendirir ve hız sınırları içinde her 10 saniyede bir gelen kutusunu kontrol ederek doğrulama kodlarını sayfayı yenilemeden gösterir.',
        ],
        tip: 'Doğrulama bağlantısı ulaşana kadar sekmeyi açık tutun; adres değiştirildiğinde veya oturum kapatıldığında önceki gelen kutusuna erişim sonlanır.',
      },
      {
        id: 'safe-vs-unsafe-uses',
        heading: 'Ne zaman kullanılmalı, ne zaman kaçınılmalı?',
        paragraphs: [
          'Geçici adresler uzun süreli sahiplik gerektirmeyen kısa doğrulamalar için tasarlanmıştır: yazılım QA testleri, bülten önizlemesi veya tek seferlik indirme bağlantıları gibi.',
          'Buna karşılık para, resmî belge, bulut yedekleme veya iki adımlı kurtarma kodu barındıran tüm hesaplarda daima kontrolü sizde olan kalıcı e-posta kullanılmalıdır.',
        ],
        bullets: [
          'Test ortamları, deneme hesapları ve misafir Wi-Fi girişleri için idealdir.',
          'Bankacılık, e-Devlet, bulut depolama ve alan adı kayıtlarında kullanmayın.',
          'Kalıcı hesaplarınızı Şifre Oluşturucu aracımızla üretilen özgün parolalarla koruyun.',
        ],
      },
      {
        id: 'blocking-remote-trackers',
        heading: 'Ek veri sızdırmadan doğrulama e-postalarını okuma',
        paragraphs: [
          'HTML e-postalar çoğu zaman mesajın açıldığı zamanı ve IP adresinizi bildiren görünmez takip pikselleri içerir. İletileri korumalı sandbox çerçevesi içinde okumak istenmeyen betikleri engellerken kodları güvenle kopyalamanızı sağlar.',
          'Özellikle az önce talep etmediğiniz bir iletideki bağlantıya tıklamadan önce gönderen alan adını mutlaka kontrol edin.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Geçici adresime gelen iletileri başkası okuyabilir mi?',
        a: 'Gelen kutusuna erişim yalnızca tarayıcı oturumunuz sırasında üretilen taşıyıcı belirteçle mümkündür. Yine de gizli belgeleri veya finansal sıfırlamaları geçici kutulara göndermeyin.',
      },
      {
        q: 'Bazı siteler neden geçici e-posta alan adlarını kabul etmiyor?',
        a: 'Kalıcı kimlik doğrulaması gereken finans ve bulut servisleri kötüye kullanımı azaltmak ve hesap kurtarma güvenliğini korumak için tek kullanımlık alan adlarını engelleyebilir.',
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
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Sorunsuz Okunan QR Kodlar İçin Kontrast, Hata Düzeltme ve PNG/SVG Seçimi',
    seoTitle: 'QR Kod Tasarım ve Baskı Rehberi | Adawati',
    seoDescription:
      'QR kodların her telefonda hızlı taranması için doğru hata düzeltme seviyesini, güvenli kenar boşluğunu ve baskı formatını seçin.',
    summary:
      'Düşük ışıkta veya parlak laminasyonda tarama hatalarını önlemek için doğru kontrast, kenar boşluğu, hata düzeltme seviyesi ve PNG/SVG dışa aktarım ayarları.',
    keyTakeaways: [
      'Açık arka plan üzerine koyu ön plan rengi kullanın; koyu zemine beyaz ters kodlar bazı eski kameralarda okunmaz.',
      'Kodun dört kenarındaki beyaz sessiz alan boşluğunu asla kesmeyin.',
      'Baskı ve tabelalar için SVG, sunum ve web görselleri için yüksek çözünürlüklü PNG (512 px–1024 px) indirin.',
    ],
    sections: [
      {
        id: 'error-correction-levels',
        heading: 'Doğru hata düzeltme seviyesini seçme (L, M, Q, H)',
        paragraphs: [
          'QR kodlar yüzeyde çizik, kat izi veya küçük lekeler olsa bile verinin okunabilmesi için Reed-Solomon yedek blokları ekler. Düzeltme oranı yükseldikçe aynı metin için kare modüller küçülür.',
          'Ekranlar, faturalar ve temiz kartvizitler için M (%15) en dengeli seçenektir. Dış mekân etiketleri, ambalaj kıvrımları veya aşınmaya açık kartlar için Q (%25) veya H (%30) tercih edin.',
        ],
        bullets: [
          'Seviye L (%7): Küçük yüzeylerde uzun URL kodlarken en seyrek deseni sunar.',
          'Seviye M (%15): Web siteleri, menüler ve sunumlar için önerilen varsayılan ayar.',
          'Seviye Q (%25) ve H (%30): Dış mekân afişleri ve kargo etiketleri için en dayanıklı seçenek.',
        ],
      },
      {
        id: 'contrast-and-quiet-zone',
        heading: 'Kontrast ve sessiz alan boşluğu neden renkten önemlidir?',
        paragraphs: [
          'Telefon kamerasının odaklanması koyu kareler ile açık zemin arasındaki parlaklık farkına dayanır. Koyu lacivert (#0F172A) veya siyahı saf beyaz (#FFFFFF) zeminle eşleştirmek hızlı algılama sağlar.',
          'Üç köşe hizalama karesinin çevresindeki 2–4 modül genişliğindeki beyaz kenar boşluğunu koruyun; aksi halde kamera kodu çevreleyen yazı veya fotoğraflardan ayırt edemez.',
        ],
        tip: 'Baskıdan önce loş iç mekân ışığında hem iOS hem Android cihazlarla okuma testi yapın ve el tipi kartlarda en az 2 × 2 cm boyutunu koruyun.',
      },
      {
        id: 'png-vs-svg-export',
        heading: 'Baskı ve web için PNG veya SVG seçimi',
        paragraphs: [
          'Vektörel SVG dosyaları vitrin çıkartmalarından PDF broşürlere kadar her baskı boyutunda jilet gibi keskin kenarlarla ölçeklenir. PNG ise e-posta bültenleri, slaytlar ve SVG desteklemeyen CMS alanları için pratiktir.',
          'Yüksek DPI baskıda PNG kullanacaksanız 256 px görseli büyütmek yerine 768×768 px veya 1024×1024 px dışa aktarın.',
        ],
      },
      {
        id: 'payload-hygiene',
        heading: 'Bağlantıları ve Wi-Fi verilerini sade tutma',
        paragraphs: [
          'Daha kısa metin daha büyük ve uzaktan hızlı taranan kareler üretir. URL’deki gereksiz UTM takip eklerini temizleyin ve Wi-Fi kodu üretirken ağ adını (SSID) ve şifreleme türünü (`WIFI:T:WPA;S:Ag;P:Sifre;;`) mutlaka doğrulayın.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Güvenilir okuma için minimum fiziksel baskı boyutu nedir?',
        a: 'Elde tutulan kartvizit ve broşürlerde en az 2 × 2 cm ölçüsünü koruyun; tarama mesafesi arttıkça boyutu orantılı büyütün.',
      },
      {
        q: 'Adawati ile oluşturulan QR kodların süresi dolar mı?',
        a: 'Hayır. Statik QR kodlar hedef metni veya bağlantıyı aracı yönlendirme olmadan doğrudan desen içine gömer.',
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
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'WebP, JPEG ve PNG Karşılaştırması: Tarayıcıda Güvenli Görsel Sıkıştırma',
    seoTitle: 'Tarayıcı İçi Görsel Sıkıştırma Rehberi | Adawati',
    seoDescription:
      'Dosyalarınızı sunucuya yüklemeden doğru piksel genişliği, format ve kalite ayarıyla görsel boyutunu nasıl küçülteceğinizi öğrenin.',
    summary:
      'Piksel yeniden boyutlandırma, WebP/JPEG/PNG format seçimi ve %75–%85 kalite ayarıyla görselleri cihazınızdan çıkarmadan nasıl hafifleteceğinizi öğrenin.',
    keyTakeaways: [
      '4000 px genişliğindeki kamera fotoğrafını 1600 px ile sınırlamak tek başına kalite düşürmekten daha fazla alan kazandırır.',
      'Modern web için WebP, evrensel fotoğraf uyumu için JPEG, keskin şeffaf grafikler için PNG seçin.',
      'Yerel HTML5 Canvas kodlaması belgelerinizi cihazınızda tutar ve EXIF konum verilerini otomatik temizler.',
    ],
    sections: [
      {
        id: 'why-dimensions-come-first',
        heading: 'Piksel boyutları dosya ağırlığını kaliteden daha hızlı azaltır',
        paragraphs: [
          'Modern telefonlar 4000 × 3000 px veya daha büyük fotoğraflar çeker; ancak blog yazıları, e-ticaret kartları ve e-postalar çoğunlukla 800 px ile 1600 px arası genişlikte görüntülenir. Genişlik ve yüksekliği iki katına çıkarmak piksel sayısını dört katına çıkarır.',
          'Kaliteyi aşırı düşürmeden önce maksimum genişliği sayfa alanınıza göre sınırlayın; %78–%85 kalite ile birleştirildiğinde %70 ile %90 arası tasarruf elde etmek kolaydır.',
        ],
      },
      {
        id: 'webp-jpeg-png-guide',
        heading: 'WebP, JPEG ve PNG arasında doğru seçim',
        paragraphs: [
          'Karmaşık bir manzara fotoğrafında PNG kullanmak kayıpsız sıkıştırma nedeniyle her sensör kumlanmasını saklamaya çalışır ve devasa dosyalar üretir.',
        ],
        bullets: [
          'WebP: Benzer netlikte JPEG’den genellikle %25–%35 daha küçüktür ve şeffaflığı destekler.',
          'JPEG: Eski e-posta istemcileri, resmî başvuru portalları ve PDF belgeleriyle evrensel uyum sağlar.',
          'PNG: Arayüz ekran görüntüleri, keskin diyagramlar ve saydam arka planlı logolar için idealdir.',
        ],
      },
      {
        id: 'visual-quality-sweet-spots',
        heading: 'Gözle görülür netlik için en iyi kalite aralığı (%75–%85)',
        paragraphs: [
          '%75 ile %85 arasında kodlayıcılar insan gözünün fark etmediği ince gürültüyü ayıklarken metin kenarlarını ve ten tonlarını korur. %60’ın altında keskin yazıların çevresinde bloklaşma başlar.',
          'Sıkıştırılmış bayt değerini mutlaka orijinalle karşılaştırın; zaten optimize edilmiş bir PNG büyürse çıkışı WebP’ye çevirin veya genişliği düşürün.',
        ],
        tip: 'Ürün galerileri ve blog görsellerinde hızlı açılış ve net görünüm için %80 kalite ve 1600 px maksimum genişlikle WebP tercih edin.',
      },
      {
        id: 'client-side-privacy',
        heading: 'Tarayıcı içi Canvas sıkıştırması hassas belgeleri nasıl korur?',
        paragraphs: [
          'Birçok çevrimiçi araç kimlik taramalarını veya imzalı sözleşmeleri uzak bulut sunucularına yükler. Adawati görseli yalnızca cihaz belleğinizde HTML5 Canvas üzerinde yeniden çizer ve gömülü GPS EXIF verilerini otomatik temizler.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Zaten küçük bir PNG dosyasında tasarruf neden %0’a yakın kalabiliyor?',
        a: 'Kayıpsız PNG kodlayıcı piksel detayını atamaz. Çıkış formatını WebP veya JPEG seçmek fotoğraflarda büyük boyut düşüşü sağlar.',
      },
      {
        q: 'Sıkıştırma sırasında kamera EXIF verileri siliniyor mu?',
        a: 'Evet. HTML5 Canvas üzerine yeniden kodlama yapıldığında GPS koordinatları ve kamera seri bilgileri kaldırılır.',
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
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Şifre Entropisi Nedir? Uzunluk Neden Tahmin Edilebilir Kalıplardan Güçlüdür?',
    seoTitle: 'Şifre Entropisi ve Güvenlik Rehberi | Adawati',
    seoDescription:
      'Bit cinsinden şifre entropisini, Web Crypto rastgeleliğinin önemini ve her hesap için benzersiz parola oluşturma yöntemlerini keşfedin.',
    summary:
      'Karakter havuzu ve uzunluğun kriptografik entropi bitlerini nasıl belirlediği, insan kalıplarının neden kırıldığı ve güvenli parola alışkanlıkları.',
    keyTakeaways: [
      '4 rastgele karakter eklemek olasılık alanını "a" harfini "@" ile değiştirmekten katbekat hızlı büyütür.',
      'Tahmin edilebilir sözde rastgelelik yerine daima kriptografik (`crypto.getRandomValues`) üretim kullanın.',
      'Her hizmet için benzersiz parola belirleyin; küçük ekler değiştirerek aynı şifreyi tekrarlamayın.',
    ],
    sections: [
      {
        id: 'what-is-entropy',
        heading: 'Şifre entropisi bit cinsinden neyi ölçer?',
        paragraphs: [
          'Entropi, parolanın tahmin edilemezliğini `uzunluk × log2(karakterHavuzu)` formülüyle bit olarak hesaplar. Her ek bit, çevrimdışı kaba kuvvet denemelerinin ortalama süresini ikiye katlar.',
          'Büyük harf, küçük harf, rakam ve sembollerden oluşan 16 karakterlik rastgele bir şifre 100 bitin üzerinde entropi üreterek modern donanım kümelerine karşı bile güçlü direnç sağlar.',
        ],
        bullets: [
          '45 bit altı: Hızlı çevrimdışı tahminlere karşı zayıftır.',
          '45–64 bit: Düşük riskli yerel hesaplar için temel düzey.',
          '65 bit ve üzeri: E-posta, bankacılık ve yönetici panelleri için güçlü koruma.',
        ],
      },
      {
        id: 'length-vs-predictable-substitutions',
        heading: '"P@ssw0rd2026!" gibi kalıplar modern kırma kurallarına neden yenilir?',
        paragraphs: [
          'İnsanlar öngörülebilir kalıplar izler: ilk harfi büyütmek, "E" yerine "3" yazmak ve sonuna yıl veya ünlem eklemek gibi. Parola denetim yazılımları bu yaygın dönüşümleri saniyeler içinde otomatik dener.',
          'Gerçek koruma, önyargısız rastgelelik ile en az 14–16 karakterlik uzunluğun birleşiminden gelir.',
        ],
      },
      {
        id: 'web-crypto-randomness',
        heading: 'Tarayıcıda Web Crypto (`crypto.getRandomValues`) neden kritiktir?',
        paragraphs: [
          'Standart `Math.random()` güvenlik değil animasyon ve simülasyon için tasarlanmıştır. Adawati sapmasız seçimle `window.crypto.getRandomValues` kullanır ve üretilen parolaları asla ağ üzerinden iletmez.',
        ],
        tip: 'Televizyona veya başka bir telefona elle yazacağınız parolalarda "Benzer karakterleri hariç tut" (`0/O`, `1/l/I`) seçeneğini açın.',
      },
      {
        id: 'password-hygiene-workflow',
        heading: 'Günlük hesap güvenliği için pratik kurallar',
        paragraphs: [
          '24 karakterlik bir parola bile iki sitede ortak kullanıldığında küçük sitedeki sızıntı diğer hesabı tehlikeye atar. Her hesap için ayrı parolayı güvenilir bir parola yöneticisinde saklayın, uygulama tabanlı 2FA açın ve kurtarma kodlarını çevrimdışı tutun.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Oturum geçmişindeki şifreler kaydediliyor mu?',
        a: 'Hayır. Üretim yalnızca cihaz belleğinizde yapılır; sekmeyi yenilediğinizde veya temizlediğinizde oturum geçmişi silinir.',
      },
      {
        q: 'Sembolleri her zaman açık tutmalı mıyım?',
        a: 'Site izin verdiği sürece sembolleri açın. Eski bir form noktalama işaretini reddederse uzunluğu 18–20 alfasayısal karaktere çıkarın.',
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
    updatedAt: '2026-12-16',
    readingTimeMinutes: 4,
    title: 'Web İçerikleri İçin Kelime Sayısı, Karakter Sınırları ve Okunabilirlik',
    seoTitle: 'Kelime Sayısı ve Okunabilirlik Rehberi | Adawati',
    seoDescription:
      'Boşluklu ve boşluksuz karakter farkını, Türkçe ve çok dilli metinlerde doğru kelime sayımını ve tahmini okuma süresini öğrenin.',
    summary:
      'Arama motoru sınırlarını tutturma, mobil okuma temposunu dengeleme ve çok dilli taslaklarda kelime tekrarlarını ayıklama rehberi.',
    keyTakeaways: [
      'Sayfa başlıklarını 60 karakterin altında, meta açıklamaları 120–160 karakter aralığında tutun.',
      'Çeviri metinleri veya SMS sınırları hazırlarken boşluklu ve boşluksuz karakter sayılarını ayrı kontrol edin.',
      'Uzun cümleleri kısaltın ve sık geçen kelimeler tablosuyla gereksiz tekrarları eleyin.',
    ],
    sections: [
      {
        id: 'chars-with-vs-without-spaces',
        heading: 'Boşluklu ve boşluksuz karakter: hangisi ne zaman önemli?',
        paragraphs: [
          'Sosyal ağlar, SMS geçitleri ve SEO alanları her boşluk ile noktalama işaretini bütçeye dâhil eder. Buna karşın akademik özetler ve çeviri fiyatlandırmaları sıklıkla kelime veya boşluksuz karakter sayısına dayanır.',
          'İki metriği aynı ekranda görmek son dakikada anlam kaybettiren kısaltmaları önler.',
        ],
        bullets: [
          'Arama başlıkları: boşluklar dâhil 50–60 karakter.',
          'Meta açıklamalar: boşluklar dâhil 120–160 karakter.',
          'Akıcı sunum konuşma hızı: dakikada yaklaşık 130 kelime.',
        ],
      },
      {
        id: 'multilingual-tokenization',
        heading: 'Türkçe özel karakterler, Latin dilleri ve Arapça metinlerde doğruluk',
        paragraphs: [
          'Yalnızca ASCII harflere göre yazılan basit sayaçlar `ğ`, `ş`, `ü`, `ı`, `é` veya Arapça harekelerle karşılaştığında tek bir kelimeyi yanlışlıkla parçalara bölebilir.',
          'Adawati, Türkçe dâhil altı dilin tamamında tutarlı ölçüm için Unicode uyumlu boşluk ve harf sınırları kullanır.',
        ],
      },
      {
        id: 'reading-time-and-pacing',
        heading: 'Okuma süresi ve sık kelimelerle taslağı sıkılaştırma',
        paragraphs: [
          'Yetişkin okurlar ekran metinlerini dakikada ortalama 200 kelime hızla okur. Kelime sayısını cümle ve paragraf sayısıyla birlikte izlemek mobilde yorucu uzun blokları fark etmenizi sağlar.',
          'Sık tekrarlanan kelimeler tablosu, dolgu ifadeleri daha net fiiller ve somut örneklerle değiştirmenize yardım eder.',
        ],
        tip: 'Mobil uyumlu rehberlerde cümle başına ortalama 15–22 kelime hedefleyip kısa ve açıklayıcı cümleleri harmanlayın.',
      },
    ],
    faqs: [
      {
        q: 'Farklı kelime işlemciler neden bazen 1–2 kelime farklı sonuç verir?',
        a: 'Tireli birleşik ifadeler, tek duran sayılar ve uzun tireler araçtan araca farklı ayrıştırılır. Boşluğa dayalı Unicode sayımı web editörleri arasında en tutarlı ölçütü verir.',
      },
      {
        q: 'Yapıştırdığım taslak metinler bir yerde saklanıyor mu?',
        a: 'Hayır. Metin analizi sıfır sunucu isteğiyle doğrudan tarayıcı sekmenizde canlı çalışır.',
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
    updatedAt: '2026-12-16',
    readingTimeMinutes: 4,
    title: 'Metrik, Emperyal ve İkili Veri Birimleri Arasında Doğru Dönüşüm',
    seoTitle: 'Birim Dönüştürme ve Veri Boyutu Rehberi | Adawati',
    seoDescription:
      'GB ve GiB arasındaki farkı, uluslararası kesin dönüşüm katsayılarını ve sıcaklık ölçeklerindeki kayma formüllerini keşfedin.',
    summary:
      'Sıcaklık dönüşümlerinin neden kaydırma formülü gerektirdiği, disk GB değerinin neden GiB’den farklı göründüğü ve yuvarlama sapmalarının nasıl önlendiği.',
    keyTakeaways: [
      'Yuvarlanmış ara adımları zincirlemek yerine daima yüksek hassasiyetli temel SI birimi üzerinden çevirin.',
      'Disk üreticileri onluk GB (10^9 bayt), işletim sistemleri ise çoğu zaman ikili GiB (2^30 bayt) kullanır.',
      'Sıcaklık ölçekleri ortak bir sıfır noktası paylaşmadığından yalnızca çarpmak hatalı sonuç verir.',
    ],
    sections: [
      {
        id: 'metric-imperial-exact-factors',
        heading: 'Yaklaşık kestirmeler yerine kesin uluslararası tanımlar',
        paragraphs: [
          'Modern emperyal birimler resmî olarak SI metrik standartlarına göre tanımlıdır: 1 inç tam 25,4 milimetreye, 1 libre ise tam 0,45359237 kilograma eşittir. Mili 1,6 ile çarpmak gibi kestirmeler büyük mühendislik sayılarında sapma biriktirir.',
          'Adawati her kategoriyi önce tek bir temel SI birimine bağlayarak ileri ve ters dönüşümlerde bire bir tutarlılık sunar.',
        ],
      },
      {
        id: 'binary-vs-decimal-storage',
        heading: '500 GB bir disk bilgisayarda neden ~465 GiB görünür?',
        paragraphs: [
          'Donanım üreticileri SSD ve bellek kartlarını 10’luk tabanla (`1 GB = 1.000.000.000 bayt`) etiketlerken işletim sistemleri çoğunlukla 2’lik tabanı (`1 GiB = 1.073.741.824 bayt`) gösterir.',
          'Veri kategorisinde bu değerleri anında karşılaştırarak bulut kotalarını ve yükleme sınırlarını netleştirebilirsiniz.',
        ],
        bullets: [
          '1 Kilobayt (KB) = 1.000 bayt, 1 Kibibayt (KiB) = 1.024 bayt.',
          '1 Gigabayt (GB) = 1.000³ bayt, 1 Gibibayt (GiB) = 1.024³ bayt (~%7,4 daha büyük).',
          'Mbps (megabit/sn) ile MB/s (megabayt/sn) farkını unutmayın: Mbps değerini 8’e bölün.',
        ],
      },
      {
        id: 'temperature-offsets',
        heading: 'Sıcaklık ölçekleri neden doğrudan çarpılamaz?',
        paragraphs: [
          'Sıfır metre sıfır fite eşittir; ancak 0 °C suyun donma noktasıyken aynı sıcaklık 32 °F ve 273,15 K değerine denk gelir. Bu nedenle 20 °C’yi Fahrenheit’a çevirmek için 9/5 ile çarpıp 32 eklemek gerekir (68 °F).',
          'İki ölçek tam −40 °C = −40 °F noktasında birbirine eşitlenir.',
        ],
        tip: 'Mutfak, laboratuvar veya kargo ölçümlerini tersten teyit etmek için Birim Dönüştürücü’deki değiştirme düğmesini kullanın.',
      },
    ],
    faqs: [
      {
        q: 'Hacim dönüştürücü hangi galon standardını kullanır?',
        a: 'Litre, mililitre ve bardak birimleriyle birlikte standart ABD sıvı galonunu (3,785411784 litre) esas alır.',
      },
      {
        q: 'Sonuçlarda kaç ondalık basamak korunur?',
        a: 'İç hesaplamalar çift duyarlıklı kayan noktayla yapılır ve sondaki gereksiz sıfırlar olmadan en fazla 7 anlamlı ondalık basamak temiz biçimde gösterilir.',
      },
    ],
  },
];
