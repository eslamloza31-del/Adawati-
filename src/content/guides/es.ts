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
    title: 'Cómo el correo temporal protege tu bandeja principal frente al spam y el rastreo',
    seoTitle: 'Guía de correo temporal y privacidad | Adawati',
    seoDescription:
      'Aprende cuándo usar un buzón temporal para registros puntuales, cómo funciona el enrutamiento de códigos de verificación y qué cuentas evitar.',
    summary:
      'Criterios prácticos para aislar descargas y pruebas rápidas de tu correo personal o laboral, entender cómo llegan los códigos de verificación y saber qué servicios exigen una dirección permanente.',
    keyTakeaways: [
      'Usa direcciones desechables para pruebas de software, redes Wi-Fi públicas y descargas puntuales sin compromiso.',
      'No vincules bancos, trámites oficiales ni correos de recuperación principal a un buzón temporal.',
      'Cambia de dirección entre registros poco confiables para impedir el cruce de perfiles entre sitios.',
    ],
    sections: [
      {
        id: 'why-email-is-an-identifier',
        heading: 'Por qué tu correo principal funciona como identificador permanente de rastreo',
        paragraphs: [
          'Cada vez que introduces tu correo real en una tienda online, descarga de documento o portal Wi-Fi público, esa dirección se convierte en una clave estable que las bases de marketing utilizan para cruzar registros entre plataformas.',
          'Incluso tras cancelar la suscripción, el correo suele permanecer en copias de seguridad o listas de afiliados. Separar las altas ocasionales en un buzón desechable frena el spam antes de que llegue a tu bandeja diaria.',
        ],
        bullets: [
          'Reduce el perfilado publicitario al probar herramientas web desconocidas.',
          'Mantiene tu bandeja laboral y personal libre de boletines automáticos.',
          'Limita el impacto si un foro o aplicación de prueba sufre una filtración de usuarios.',
        ],
      },
      {
        id: 'how-temp-mail-routing-works',
        heading: 'Cómo recibe mensajes una bandeja temporal',
        paragraphs: [
          'Los servicios de correo temporal mantienen dominios con registros MX activos que aceptan mensajes SMTP igual que cualquier proveedor tradicional. Al iniciar sesión, se crea un buzón aleatorio con un token de acceso temporal.',
          'Adawati enruta las consultas a través de su proxy de servidor (/api/mailtm) hacia Mail.tm y comprueba nuevos correos cada 10 segundos dentro de los límites de frecuencia, mostrando enlaces de confirmación y códigos de seis dígitos al instante sin recargar la página.',
        ],
        tip: 'Mantén abierta la pestaña hasta recibir el código; cambiar de dirección o cerrar la sesión termina el acceso al buzón anterior.',
      },
      {
        id: 'safe-vs-unsafe-uses',
        heading: 'Cuándo conviene usarlo y cuándo debes evitarlo',
        paragraphs: [
          'Las direcciones temporales están pensadas para verificaciones de bajo riesgo: pruebas QA, vistas previas de boletines o cupones de un solo uso antes de decidir si compartes tu correo real.',
          'Cualquier cuenta vinculada a dinero, documentos legales, almacenamiento en la nube o códigos de recuperación en dos pasos debe depender siempre de una cuenta permanente bajo tu control.',
        ],
        bullets: [
          'Ideal para entornos de prueba, descargas únicas y portales Wi-Fi de invitados.',
          'Evítalo en banca, administración pública, dominios web o recuperación de contraseñas.',
          'Protege tus cuentas duraderas con claves únicas de nuestro Generador de Contraseñas.',
        ],
      },
      {
        id: 'blocking-remote-trackers',
        heading: 'Leer correos de verificación sin filtrar metadatos extra',
        paragraphs: [
          'Muchos mensajes HTML incluyen diminutos píxeles de rastreo que notifican cuándo abriste el correo junto con tu IP y navegador. Revisar los mensajes en un visor aislado dentro de sandbox bloquea scripts no deseados mientras copias tu código con seguridad.',
          'Comprueba siempre el dominio del remitente antes de abrir cualquier enlace externo que no hayas solicitado unos segundos antes.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Alguien más puede leer los mensajes de mi dirección temporal?',
        a: 'El acceso al buzón exige el token de sesión generado exclusivamente en tu navegador al crear la cuenta. Aun así, nunca envíes documentos confidenciales a buzones temporales.',
      },
      {
        q: '¿Por qué algunos sitios bloquean dominios temporales?',
        a: 'Las plataformas financieras o de larga duración restringen dominios desechables para prevenir abusos y asegurar la recuperación futura de la cuenta.',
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
    title: 'Guía de tamaño, contraste y corrección de errores para códigos QR fiables',
    seoTitle: 'Guía de diseño e impresión de códigos QR | Adawati',
    seoDescription:
      'Elige el nivel adecuado de corrección de errores, conserva el margen blanco y decide cuándo descargar PNG o SVG para pantalla e imprenta.',
    summary:
      'Cómo evitar fallos de lectura bajo luz tenue o papel plastificado eligiendo el contraste, margen seguro, nivel de redundancia y formato de exportación adecuados.',
    keyTakeaways: [
      'Usa módulos oscuros sobre fondo claro; los códigos invertidos blanco sobre negro fallan en cámaras antiguas.',
      'Conserva siempre un margen blanco continuo alrededor de los cuatro lados del código.',
      'Descarga SVG para imprenta y cartelería, y PNG de alta resolución (512 px–1024 px) para presentaciones y web.',
    ],
    sections: [
      {
        id: 'error-correction-levels',
        heading: 'Elegir el nivel de corrección de errores (L, M, Q, H)',
        paragraphs: [
          'Los códigos QR incorporan bloques redundantes Reed-Solomon que permiten decodificar el contenido incluso si la etiqueta sufre arañazos o dobleces. A mayor nivel de recuperación, mayor densidad de cuadrados pequeños.',
          'El nivel M (15 %) ofrece el equilibrio ideal para pantallas, facturas y tarjetas de visita. Elige Q (25 %) o H (30 %) en pegatinas exteriores, envases o carteles expuestos al desgaste.',
        ],
        bullets: [
          'Nivel L (7 %): patrón más limpio cuando codificas URL largas en espacios reducidos.',
          'Nivel M (15 %): opción predeterminada recomendada para cartas, presentaciones y sitios web.',
          'Niveles Q (25 %) y H (30 %): indicados para carteles exteriores y paquetes de envío.',
        ],
      },
      {
        id: 'contrast-and-quiet-zone',
        heading: 'Por qué el contraste y la zona de margen importan más que el color',
        paragraphs: [
          'El enfoque automático de los teléfonos depende de una separación clara de luminancia entre el código y el fondo. Combinar azul marino oscuro (#0F172A) o negro sobre blanco puro (#FFFFFF) garantiza lectura inmediata.',
          'Nunca recortes el borde vacío que rodea la matriz: las cámaras necesitan un margen tranquilo de 2 a 4 módulos para detectar las tres esquinas de alineación frente al texto cercano.',
        ],
        tip: 'En tarjetas impresas procura un tamaño mínimo de 2 × 2 cm y realiza pruebas con al menos dos teléfonos antes de imprimir tiradas largas.',
      },
      {
        id: 'png-vs-svg-export',
        heading: 'Cuándo descargar PNG o SVG para pantalla e imprenta',
        paragraphs: [
          'El archivo vectorial SVG escala a cualquier formato de cartel o folleto PDF con bordes perfectamente nítidos. El formato PNG es idóneo para correos, diapositivas y plataformas CMS que restringen gráficos vectoriales.',
          'Si utilizas PNG para imprimir, exporta a 768×768 px o 1024×1024 px en lugar de ampliar un mapa de bits de 256 px que difumine las esquinas.',
        ],
      },
      {
        id: 'payload-hygiene',
        heading: 'Mantener compactos los enlaces y los datos Wi-Fi',
        paragraphs: [
          'Un texto más breve genera cuadrados más grandes y fáciles de enfocar a mayor distancia. Elimina parámetros de rastreo innecesarios antes de codificar una URL y verifica el nombre exacto de red (SSID) y cifrado al crear códigos Wi-Fi (`WIFI:T:WPA;S:Red;P:Clave;;`).',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Cuál es el tamaño mínimo impreso recomendable para un código QR?',
        a: 'Para folletos y tarjetas de mano mantén al menos 2 × 2 cm, aumentando proporcionalmente si se va a escanear desde mayor distancia.',
      },
      {
        q: '¿Caducan los códigos QR generados en Adawati?',
        a: 'No. Son códigos estáticos que incrustan el texto o enlace directamente en la matriz sin intermediarios de redirección.',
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
    title: 'WebP, JPEG y PNG: comprime imágenes en tu navegador sin subir archivos',
    seoTitle: 'Guía de compresión local de imágenes: WebP vs JPEG | Adawati',
    seoDescription:
      'Reduce el peso de tus fotografías ajustando el ancho máximo, la calidad y el formato desde el propio navegador manteniendo tus archivos privados.',
    summary:
      'Cómo combinar ajuste de ancho máximo, elección de formato (WebP, JPEG o PNG) y calidad entre el 75 % y 85 % para aligerar imágenes conservando nitidez y privacidad total.',
    keyTakeaways: [
      'Limitar una foto de cámara de 4000 px a 1600 px de ancho reduce más peso que bajar la calidad al extremo.',
      'Elige WebP para webs modernas, JPEG para máxima compatibilidad en fotos y PNG solo para transparencias o gráficos nítidos.',
      'El procesamiento local mediante HTML5 Canvas elimina datos EXIF y mantiene tus documentos privados en tu equipo.',
    ],
    sections: [
      {
        id: 'why-dimensions-come-first',
        heading: 'Por qué las dimensiones en píxeles pesan más que el control de calidad',
        paragraphs: [
          'Las cámaras móviles capturan fácilmente 4000 × 3000 px, mientras que artículos de blog, catálogos y adjuntos suelen mostrarse entre 800 px y 1600 px de ancho. Duplicar ancho y alto cuadruplica el total de píxeles.',
          'Ajustar primero el ancho máximo a la medida real de tu diseño permite mantener la calidad entre 78 % y 85 % logrando ahorros habituales del 70 % al 90 %.',
        ],
      },
      {
        id: 'webp-jpeg-png-guide',
        heading: 'Diferencias prácticas entre WebP, JPEG y PNG',
        paragraphs: [
          'Guardar una fotografía compleja en PNG produce archivos enormes porque la compresión sin pérdida intenta conservar cada detalle del sensor.',
        ],
        bullets: [
          'WebP: mejor opción web general, entre un 25 % y 35 % más ligero que JPEG con nitidez equivalente y soporte alfa.',
          'JPEG: compatibilidad universal con clientes de correo antiguos, formularios oficiales y PDF.',
          'PNG: indicado para capturas de pantalla, logotipos, diagramas e imágenes con fondo transparente.',
        ],
      },
      {
        id: 'visual-quality-sweet-spots',
        heading: 'El punto óptimo de calidad visual (75 %–85 %)',
        paragraphs: [
          'Entre 75 % y 85 %, los codificadores descartan ruido imperceptible manteniendo bordes definidos y tonos naturales. Por debajo del 60 % suelen aparecer bloques visibles alrededor de textos o cielos planos.',
          'Compara siempre el peso resultante frente al original: si un PNG ya optimizado crece al re-codificarlo, cambia la salida a WebP o reduce el ancho máximo.',
        ],
        tip: 'Para tiendas online y blogs, exporta en WebP al 80 % de calidad con un ancho máximo de 1600 px.',
      },
      {
        id: 'client-side-privacy',
        heading: 'Privacidad en el cliente y limpieza de metadatos EXIF',
        paragraphs: [
          'Muchos sitios suben tus facturas o documentos de identidad a servidores remotos. Adawati redibuja y recomprime tu archivo exclusivamente dentro de la memoria del navegador mediante HTML5 Canvas, eliminando automáticamente las coordenadas GPS EXIF.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Por qué un archivo PNG pequeño puede ahorrar cerca del 0 %?',
        a: 'PNG es un formato sin pérdida que no descarta detalle fotográfico. Cambia la salida a WebP o JPEG para lograr una gran reducción de tamaño.',
      },
      {
        q: '¿Se borran los metadatos EXIF al comprimir en el navegador?',
        a: 'Sí. Al re-codificar los píxeles sobre Canvas se genera una imagen limpia sin ubicación GPS ni número de cámara.',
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
    title: 'Entropía de contraseñas: por qué la longitud supera los trucos previsibles',
    seoTitle: 'Guía de seguridad y entropía de contraseñas | Adawati',
    seoDescription:
      'Aprende qué miden los bits de entropía, por qué usamos Web Crypto en tu navegador y cómo crear claves únicas fáciles de teclear cuando hace falta.',
    summary:
      'Cómo se calcula la resistencia criptográfica en bits, por qué los patrones humanos fallan ante diccionarios modernos y cómo proteger tus cuentas a diario.',
    keyTakeaways: [
      'Añadir 4 caracteres aleatorios amplía las combinaciones mucho más rápido que cambiar una «a» por «@».',
      'Usa siempre aleatoriedad criptográfica (`crypto.getRandomValues`) en lugar de fórmulas matemáticas predecibles.',
      'Emplea una clave única por servicio; no reutilices contraseñas entre plataformas ni siquiera variando el final.',
    ],
    sections: [
      {
        id: 'what-is-entropy',
        heading: 'Qué mide realmente la entropía en bits',
        paragraphs: [
          'La entropía cuantifica lo impredecible que es una clave combinando longitud y tamaño del conjunto de caracteres: `longitud × log2(tamañoDelConjunto)`. Cada bit extra duplica el número de intentos necesarios en un ataque por fuerza bruta.',
          'Una contraseña aleatoria de 16 caracteres con mayúsculas, minúsculas, cifras y símbolos supera los 100 bits de entropía, fuera del alcance práctico de ataques automatizados.',
        ],
        bullets: [
          'Menos de 45 bits: vulnerable a descifrado rápido fuera de línea.',
          '45–64 bits: nivel básico para accesos locales de bajo riesgo.',
          '65+ bits: protección sólida para correo, banca y copias en la nube.',
        ],
      },
      {
        id: 'length-vs-predictable-substitutions',
        heading: 'Por qué «P@ssw0rd2026!» falla frente a reglas modernas',
        paragraphs: [
          'Las personas siguen hábitos repetitivos: mayúscula inicial, sustituir «E» por «3» y añadir el año al final. Los motores de auditoría actuales prueban miles de sustituciones comunes en segundos.',
          'La verdadera fortaleza combina aleatoriedad uniforme y una longitud mínima de 14 a 16 caracteres.',
        ],
      },
      {
        id: 'web-crypto-randomness',
        heading: 'Generación local mediante Web Crypto (`crypto.getRandomValues`)',
        paragraphs: [
          'La función estándar `Math.random()` no es apta para seguridad. Adawati emplea `window.crypto.getRandomValues` con muestreo uniforme sin sesgos para generar cada símbolo localmente sin enviar nada por la red.',
        ],
        tip: 'Activa «Excluir caracteres ambiguos» (`0/O`, `1/l/I`) cuando debas copiar la clave manualmente en un televisor o teléfono.',
      },
      {
        id: 'password-hygiene-workflow',
        heading: 'Hábitos prácticos para proteger tus cuentas personales',
        paragraphs: [
          'Incluso una clave de 24 caracteres pierde eficacia si la repites en un foro que sufre una brecha. Guarda contraseñas distintas en un gestor confiable, activa la verificación en dos pasos (2FA) y conserva tus códigos de respaldo sin conexión.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Adawati guarda el historial de contraseñas generadas?',
        a: 'No. Solo vive temporalmente en la memoria de la pestaña y desaparece al limpiar o recargar la página.',
      },
      {
        q: '¿Conviene activar siempre los símbolos especiales?',
        a: 'Sí, siempre que el sitio los admita. Si un portal antiguo rechaza signos de puntuación, sube la longitud a 18 o 20 caracteres alfanuméricos.',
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
    title: 'Conteo de palabras, límites de caracteres y ritmo de lectura para web',
    seoTitle: 'Guía de conteo de palabras y legibilidad | Adawati',
    seoDescription:
      'Controla caracteres con y sin espacios en español y otros idiomas, estima tiempos de lectura y detecta repeticiones antes de publicar.',
    summary:
      'Guía editorial para ajustar títulos SEO y redes sociales, calcular tiempos de lectura y locución y evitar repeticiones en artículos digitales.',
    keyTakeaways: [
      'Mantén los títulos SEO por debajo de 60 caracteres y las meta descripciones entre 120 y 160 caracteres.',
      'Distingue caracteres con espacios (campos web y SEO) de caracteres sin espacios (presupuestos de traducción).',
      'Acorta oraciones extensas y revisa la tabla de palabras frecuentes para aligerar repeticiones.',
    ],
    sections: [
      {
        id: 'chars-with-vs-without-spaces',
        heading: 'Caracteres con espacios frente a sin espacios: cuándo usar cada métrica',
        paragraphs: [
          'Los buscadores, pasarelas SMS y redes sociales cuentan cada espacio y signo dentro de su límite máximo. En cambio, muchas tarifas de traducción o resúmenes académicos utilizan el conteo de palabras o los caracteres sin espacios.',
          'Ver ambos totales a la vez evita recortes precipitados antes de publicar.',
        ],
        bullets: [
          'Títulos SEO: 50 a 60 caracteres con espacios.',
          'Meta descripciones: 120 a 160 caracteres con espacios.',
          'Ritmo medio de exposición oral: unas 130 palabras por minuto.',
        ],
      },
      {
        id: 'multilingual-tokenization',
        heading: 'Conteo fiable en español, tildes y alfabetos no latinos',
        paragraphs: [
          'Muchos contadores básicos basados en ASCII cortan palabras al encontrar vocales con tilde (`á`, `é`, `ñ`, `ü`) o texto en árabe y turco, alterando las cifras reales.',
          'Adawati aplica segmentación Unicode precisa para ofrecer resultados limpios en los seis idiomas de la plataforma.',
        ],
      },
      {
        id: 'reading-time-and-pacing',
        heading: 'Ritmo de lectura y palabras repetidas en pantallas móviles',
        paragraphs: [
          'La mayoría de las personas lee prosa digital a unas 200 palabras por minuto. Vigilar el equilibrio entre oraciones y párrafos impide muros de texto difíciles de seguir en el teléfono.',
          'Consultar el resumen de términos más repetidos te ayuda a variar sinónimos y ganar claridad.',
        ],
        tip: 'Procura que tus oraciones promedien entre 15 y 22 palabras en guías prácticas, alternando frases directas con explicaciones breves.',
      },
    ],
    faqs: [
      {
        q: '¿Por qué dos editores pueden variar en 1 o 2 palabras?',
        a: 'Cada programa trata de forma distinta los guiones, números sueltos y rayas tipográficas. La división por espacios Unicode ofrece la referencia más uniforme en la web.',
      },
      {
        q: '¿El texto pegado se envía a algún servidor?',
        a: 'No. Todo el análisis ocurre de forma instantánea dentro de tu navegador sin tráfico externo.',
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
    title: 'Cómo evitar errores entre sistema métrico, imperial y datos binarios',
    seoTitle: 'Guía de precisión en conversión de unidades | Adawati',
    seoDescription:
      'Comprende la diferencia entre GB y GiB, los factores internacionales exactos y por qué las temperaturas requieren ajuste de desplazamiento.',
    summary:
      'Por qué las escalas térmicas necesitan suma de desplazamiento, en qué difieren GB decimales y GiB binarios y cómo evitar errores de redondeo.',
    keyTakeaways: [
      'Convierte siempre a través de una unidad base SI de alta precisión en lugar de encadenar redondeos intermedios.',
      'Un disco de 500 GB decimales equivale aproximadamente a 465 GiB binarios en un sistema operativo.',
      'Las escalas de temperatura no comparten el mismo cero, por lo que no basta con multiplicar.',
    ],
    sections: [
      {
        id: 'metric-imperial-exact-factors',
        heading: 'Factores oficiales exactos frente a atajos aproximados',
        paragraphs: [
          'Las unidades imperiales modernas se definen oficialmente respecto al Sistema Internacional: 1 pulgada equivale exactamente a 25,4 milímetros y 1 libra avoirdupois a 0,45359237 kilogramos. Usar atajos como «multiplicar millas por 1,6» acumula errores relevantes.',
          'Adawati pasa cada valor a una unidad SI canónica antes de escalar al destino, manteniendo resultados reversibles al intercambiar unidades.',
        ],
      },
      {
        id: 'binary-vs-decimal-storage',
        heading: 'Por qué una unidad de 500 GB muestra ~465 GiB en el ordenador',
        paragraphs: [
          'Los fabricantes etiquetan discos SSD y tarjetas usando múltiplos decimales de base 10 (`1 GB = 1.000.000.000 bytes`), mientras que muchos sistemas operativos calculan en potencias binarias de 1024 (`1 GiB = 1.073.741.824 bytes`).',
          'Comprobar la equivalencia en nuestra categoría Datos aclara de inmediato límites de subida y espacio disponible.',
        ],
        bullets: [
          '1 kilobyte (KB) = 1.000 bytes frente a 1 kibibyte (KiB) = 1.024 bytes.',
          '1 gigabyte (GB) = 1.000³ bytes frente a 1 gibibyte (GiB) = 1.024³ bytes (~7,4 % mayor).',
          'No confundas Mbps (megabits/s) con MB/s (megabytes/s: divide Mbps entre 8).',
        ],
      },
      {
        id: 'temperature-offsets',
        heading: 'Por qué las escalas térmicas requieren desplazamiento',
        paragraphs: [
          'Mientras cero metros equivale a cero pies, 0 °C equivale a 32 °F y a 273,15 K. Por eso convertir 20 °C a Fahrenheit exige multiplicar por 9/5 y sumar 32 (68 °F).',
          'Como punto curioso de verificación, ambas escalas coinciden exactamente en −40 °C = −40 °F.',
        ],
        tip: 'Pulsa el botón de intercambio en el Conversor de Unidades siempre que quieras comprobar medidas culinarias, de laboratorio o envío en ambos sentidos.',
      },
    ],
    faqs: [
      {
        q: '¿Qué estándar de galón utiliza el conversor?',
        a: 'Utiliza el galón líquido estadounidense estándar (3,785411784 litros) junto con litros, mililitros y tazas.',
      },
      {
        q: '¿Cuántos decimales conserva el resultado?',
        a: 'Los cálculos se realizan en doble precisión y se muestran limpios hasta 7 cifras decimales significativas sin ceros sobrantes.',
      },
    ],
  },
];
