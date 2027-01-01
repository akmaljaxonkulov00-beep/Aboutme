import type { Locale } from "./config";

export interface Messages {
  brand: {
    owner: string;
    slogan: string;
    tagline: string;
  };
  nav: {
    home: string;
    about: string;
    interests: string;
    thoughts: string;
    creations: string;
    achievements: string;
    library: string;
    principles: string;
    goals: string;
    annualReviews: string;
    gallery: string;
    guestbook: string;
    contact: string;
    more: string;
    menu: string;
    close: string;
    admin: string;
    signIn: string;
    signOut: string;
  };
  common: {
    comingSoon: string;
    comingSoonDetail: string;
    readMore: string;
    viewAll: string;
    back: string;
    backToHome: string;
    share: string;
    shareTelegram: string;
    copyLink: string;
    copied: string;
    views: string;
    readingTime: string;
    minutes: string;
    published: string;
    updated: string;
    writtenOn: string;
    allCategories: string;
    searchPlaceholder: string;
    sortNewest: string;
    sortOldest: string;
    sortPopular: string;
    loading: string;
    errorTitle: string;
    errorDescription: string;
    retry: string;
    notFoundTitle: string;
    notFoundDescription: string;
    availableIn: string;
    notTranslatedTitle: string;
    notTranslatedDesc: string;
    openIn: string;
    previous: string;
    next: string;
    closeModal: string;
    page: string;
    of: string;
    clearFilters: string;
    noResults: string;
    document: string;
    openDocument: string;
  };
  home: {
    eyebrow: string;
    portraitPlaceholder: string;
    aboutCta: string;
    thoughtsCta: string;
    latestArticles: string;
    latestPoems: string;
    selectedThoughts: string;
    featuredAchievements: string;
    librarySamples: string;
    galleryPreview: string;
    connectTitle: string;
    guestbookCta: string;
    emptyArchiveNote: string;
  };
  about: {
    title: string;
    subtitle: string;
    personalInfo: string;
    fullName: string;
    birthDate: string;
    birthPlace: string;
    origin: string;
    currentEducation: string;
    currentActivity: string;
    biography: string;
    lifeJourney: string;
    education: string;
    milestones: string;
    projects: string;
    futureDirections: string;
    notProvidedYet: string;
  };
  interests: {
    title: string;
    subtitle: string;
    details: string;
  };
  thoughts: {
    title: string;
    subtitle: string;
    articlesTab: string;
    shortThoughtsTab: string;
    allTab: string;
    featuredLabel: string;
    shortThoughtLabel: string;
  };
  creations: {
    title: string;
    subtitle: string;
    allGenres: string;
    genres: {
      poem: string;
      story: string;
      essay: string;
      other: string;
    };
    audioAvailable: string;
    videoAvailable: string;
  };
  achievements: {
    title: string;
    subtitle: string;
    issuer: string;
    date: string;
    zoomHint: string;
    kinds: {
      certificate: string;
      diploma: string;
      award: string;
      competition: string;
      olympiad: string;
      project: string;
      other: string;
    };
  };
  library: {
    title: string;
    subtitle: string;
    allStatuses: string;
    statuses: {
      read: string;
      reading: string;
      planned: string;
    };
    author: string;
    year: string;
    review: string;
    noReview: string;
  };
  principles: {
    title: string;
    subtitle: string;
  };
  goals: {
    title: string;
    subtitle: string;
    allCategories: string;
    categories: {
      personal: string;
      education: string;
      career: string;
      creative: string;
      financial: string;
      long_term: string;
    };
    statuses: {
      planned: string;
      in_progress: string;
      completed: string;
    };
    startDate: string;
    targetDate: string;
    outcome: string;
  };
  annualReviews: {
    title: string;
    subtitle: string;
    yearSuffix: string;
    sections: {
      summary: string;
      achievements: string;
      events: string;
      lessons: string;
      knowledge: string;
      completedWork: string;
      challenges: string;
      nextYearPlans: string;
      photos: string;
    };
  };
  gallery: {
    title: string;
    subtitle: string;
    albums: string;
    allPhotos: string;
    photosCount: string;
  };
  contact: {
    title: string;
    subtitle: string;
    email: string;
    noContactsYet: string;
    guestbookInvite: string;
  };
  guestbook: {
    title: string;
    subtitle: string;
    privacyNote: string;
    signInWithGoogle: string;
    signedInAs: string;
    signOut: string;
    nameLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    pendingNotice: string;
    oauthNotConfigured: string;
    emptyEntries: string;
    moderationInfo: string;
    errorSubmit: string;
    rateLimitError: string;
  };
  footer: {
    explore: string;
    archive: string;
    legal: string;
    privacy: string;
    terms: string;
    cookies: string;
    digitalArchiveNote: string;
    totalViewsLabel: string;
  };
  legal: {
    privacyTitle: string;
    termsTitle: string;
    cookiesTitle: string;
    lastUpdatedNote: string;
    editableNotice: string;
  };
}

const uz: Messages = {
  brand: {
    owner: "Akmal Jaxonkulov",
    slogan: "Hayot, tafakkur va ijod",
    tagline:
      "Bu mening hayot yo‘lim, tafakkurim, ijodim, izlanishlarim va kelajak sari bosayotgan qadamlarimning raqamli tarixidir.",
  },
  nav: {
    home: "Bosh sahifa",
    about: "Men haqimda",
    interests: "Qiziqishlarim",
    thoughts: "Falsafiy fikrlar",
    creations: "She’rlar va ijod",
    achievements: "Yutuqlarim",
    library: "Kutubxona",
    principles: "Tamoyillarim",
    goals: "Maqsadlarim",
    annualReviews: "Yillik sarhisob",
    gallery: "Fotogalereya",
    guestbook: "Mehmonlar kitobi",
    contact: "Aloqa",
    more: "Bo‘limlar",
    menu: "Menyu",
    close: "Yopish",
    admin: "Admin",
    signIn: "Google orqali kirish",
    signOut: "Chiqish",
  },
  common: {
    comingSoon: "Ma’lumot tez orada joylashtiriladi",
    comingSoonDetail:
      "Ushbu bo‘lim shaxsiy arxivga haqiqiy ma’lumotlar kiritilishi bilan boyitib boriladi.",
    readMore: "Batafsil o‘qish",
    viewAll: "Barchasini ko‘rish",
    back: "Ortga",
    backToHome: "Bosh sahifaga qaytish",
    share: "Ulashish",
    shareTelegram: "Telegramda ulashish",
    copyLink: "Havolani nusxalash",
    copied: "Nusxalandi",
    views: "Ko‘rishlar",
    readingTime: "O‘qish vaqti",
    minutes: "daq.",
    published: "Nashr qilingan",
    updated: "Oxirgi tahrir",
    writtenOn: "Yozilgan sana",
    allCategories: "Barcha kategoriyalar",
    searchPlaceholder: "Qidirish...",
    sortNewest: "Eng yangilari",
    sortOldest: "Eng eskilari",
    sortPopular: "Eng ko‘p o‘qilganlar",
    loading: "Yuklanmoqda...",
    errorTitle: "Xatolik yuz berdi",
    errorDescription:
      "Sahifani yuklashda kutilmagan xatolik yuz berdi. Iltimos, birozdan so‘ng qayta urinib ko‘ring.",
    retry: "Qayta urinish",
    notFoundTitle: "Sahifa topilmadi",
    notFoundDescription:
      "Siz izlayotgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan.",
    availableIn: "Mavjud tillar:",
    notTranslatedTitle: "Ushbu tilda hali tarjima mavjud emas",
    notTranslatedDesc:
      "Boshqa tildagi matn bu yerda avtomatik ravishda ko‘rsatilmaydi. Materialni mavjud tilda o‘qishingiz mumkin:",
    openIn: "Ochish:",
    previous: "Oldingi",
    next: "Keyingi",
    closeModal: "Yopish",
    page: "Sahifa",
    of: "/",
    clearFilters: "Filtrlarni tozalash",
    noResults: "So‘rov bo‘yicha natija topilmadi.",
    document: "Hujjat",
    openDocument: "Hujjatni ochish",
  },
  home: {
    eyebrow: "Shaxsiy raqamli arxiv",
    portraitPlaceholder: "Portret tez orada joylashtiriladi",
    aboutCta: "Men haqimda",
    thoughtsCta: "Falsafiy fikrlar",
    latestArticles: "So‘nggi maqolalar",
    latestPoems: "So‘nggi she’rlar va ijod",
    selectedThoughts: "Tanlangan falsafiy fikrlar",
    featuredAchievements: "Yutuqlarimdan ayrimlari",
    librarySamples: "Kutubxonamdan namunalar",
    galleryPreview: "Fotogalereya",
    connectTitle: "Bog‘lanish va ijtimoiy tarmoqlar",
    guestbookCta: "Mehmonlar kitobiga yozish",
    emptyArchiveNote:
      "Sayt to‘liq tayyor va ishga tushirilgan. Haqiqiy maqolalar, she’rlar, kitoblar va suratlar administrator paneli orqali bosqichma-bosqich joylashtiriladi.",
  },
  about: {
    title: "Men haqimda",
    subtitle: "Tarjimai hol, ta’lim, faoliyat va hayot yo‘lim.",
    personalInfo: "Asosiy ma’lumotlar",
    fullName: "To‘liq ism-familiya",
    birthDate: "Tug‘ilgan sana",
    birthPlace: "Tug‘ilgan joy",
    origin: "Qayerdan",
    currentEducation: "Hozirgi ta’lim",
    currentActivity: "Hozirgi faoliyat",
    biography: "Tarjimai hol",
    lifeJourney: "Hayot yo‘lim",
    education: "Ta’lim muassasalari",
    milestones: "Muhim bosqichlar",
    projects: "Ishlarim va loyihalarim",
    futureDirections: "Kelajakdagi yo‘nalishlarim",
    notProvidedYet: "Hali kiritilmagan",
  },
  interests: {
    title: "Qiziqishlarim",
    subtitle: "Tafakkurim va dunyoqarashimni boyitadigan sohalar.",
    details: "Batafsil",
  },
  thoughts: {
    title: "Falsafiy fikrlarim",
    subtitle: "Hayot, inson, vaqt, erkinlik va ichki dunyo haqidagi mustaqil mushohadalar.",
    articlesTab: "Maqolalar",
    shortThoughtsTab: "Qisqa fikrlar",
    allTab: "Barchasi",
    featuredLabel: "Tanlangan",
    shortThoughtLabel: "Qisqa fikr",
  },
  creations: {
    title: "She’rlarim va ijodim",
    subtitle: "She’rlar, hikoyalar, esselar va badiiy izlanishlar.",
    allGenres: "Barcha janrlar",
    genres: {
      poem: "She’r",
      story: "Hikoya",
      essay: "Esse",
      other: "Boshqa ijod",
    },
    audioAvailable: "Audio mavjud",
    videoAvailable: "Video mavjud",
  },
  achievements: {
    title: "Yutuqlarim",
    subtitle: "Sertifikatlar, diplomlar, mukofotlar va muhim natijalar.",
    issuer: "Bergan tashkilot",
    date: "Sana",
    zoomHint: "Kattalashtirib ko‘rish",
    kinds: {
      certificate: "Sertifikat",
      diploma: "Diplom",
      award: "Mukofot",
      competition: "Tanlov",
      olympiad: "Olimpiada",
      project: "Loyiha",
      other: "Boshqa",
    },
  },
  library: {
    title: "Mening kutubxonam",
    subtitle: "Tafakkurimga ta’sir ko‘rsatgan va rejadagi kitoblar.",
    allStatuses: "Barcha holatlar",
    statuses: {
      read: "O‘qilgan",
      reading: "O‘qilmoqda",
      planned: "O‘qish rejasida",
    },
    author: "Muallif",
    year: "Nashr yili",
    review: "Xulosa va sharh",
    noReview: "Sharh kiritilmagan",
  },
  principles: {
    title: "Hayotiy tamoyillarim",
    subtitle: "Qadriyatlarim va kundalik qarorlarimga tayanch bo‘ladigan qoidalar.",
  },
  goals: {
    title: "Maqsadlarim",
    subtitle: "Shaxsiy, ta’lim, kasbiy va uzoq muddatli rejalarim.",
    allCategories: "Barcha yo‘nalishlar",
    categories: {
      personal: "Shaxsiy",
      education: "Ta’lim",
      career: "Kasbiy",
      creative: "Ijodiy",
      financial: "Moliyaviy",
      long_term: "Uzoq muddatli",
    },
    statuses: {
      planned: "Rejalashtirilgan",
      in_progress: "Jarayonda",
      completed: "Bajarilgan",
    },
    startDate: "Boshlanish sanasi",
    targetDate: "Rejalashtirilgan muddat",
    outcome: "Natija / izoh",
  },
  annualReviews: {
    title: "Yillik sarhisob",
    subtitle: "Har bir yilning muhim natijalari, saboqlari va kelajak rejalari.",
    yearSuffix: "-yil sarhisobi",
    sections: {
      summary: "Umumiy xulosa",
      achievements: "Erishilgan natijalar",
      events: "Muhim voqealar",
      lessons: "O‘rganilgan saboqlar",
      knowledge: "Yangi bilimlar",
      completedWork: "Amalga oshirilgan ishlar",
      challenges: "Qiyinchiliklar",
      nextYearPlans: "Kelgusi yil rejalari",
      photos: "Yil suratlari",
    },
  },
  gallery: {
    title: "Fotogalereya",
    subtitle: "Shaxsiy suratlar, xotiralar va muhim lahzalar.",
    albums: "Albomlar",
    allPhotos: "Barcha suratlar",
    photosCount: "ta surat",
  },
  contact: {
    title: "Aloqa",
    subtitle: "Ijtimoiy tarmoqlar va rasmiy bog‘lanish kanallari.",
    email: "Elektron pochta",
    noContactsYet:
      "Aloqa ma’lumotlari tez orada administrator paneli orqali joylashtiriladi.",
    guestbookInvite:
      "Shuningdek, fikr yoki tilaklaringizni Mehmonlar kitobida qoldirishingiz mumkin.",
  },
  guestbook: {
    title: "Mehmonlar kitobi",
    subtitle: "Fikr, tilak va mulohazalaringizni qoldiring.",
    privacyNote:
      "Saytni ko‘rish uchun ro‘yxatdan o‘tish shart emas. Google orqali kirish faqat izoh qoldirish va spamdan himoya uchun ishlatiladi. Mehmon profili yaratilmaydi va elektron pochta manzilingiz ommaga ko‘rsatilmaydi.",
    signInWithGoogle: "Izoh yozish uchun Google orqali tasdiqlash",
    signedInAs: "Tasdiqlangan mehmon:",
    signOut: "Chiqish",
    nameLabel: "Ismingiz",
    messageLabel: "Izohingiz",
    messagePlaceholder: "O‘z fikr yoki tilagingizni yozing...",
    submit: "Izohni yuborish",
    submitting: "Yuborilmoqda...",
    pendingNotice:
      "Izohingiz qabul qilindi! U administrator tasdiqlaganidan so‘ng ommaviy ro‘yxatda ko‘rinadi.",
    oauthNotConfigured:
      "Google OAuth kalitlari hali serverda sozlanmagan. Administrator ushbu sozlamani yakunlagach, izoh qoldirish faollashadi.",
    emptyEntries: "Hozircha tasdiqlangan izohlar yo‘q. Birinchi bo‘lib fikr qoldiring.",
    moderationInfo:
      "Barcha izohlar chop etilishidan oldin moderatsiyadan o‘tadi.",
    errorSubmit: "Izohni yuborishda xatolik yuz berdi.",
    rateLimitError: "Juda ko‘p urinish. Iltimos, biroz kutib qayta urinib ko‘ring.",
  },
  footer: {
    explore: "Asosiy",
    archive: "Arxiv",
    legal: "Huquqiy ma’lumot",
    privacy: "Maxfiylik siyosati",
    terms: "Foydalanish shartlari",
    cookies: "Cookie va analitika",
    digitalArchiveNote: "Shaxsiy raqamli arxiv",
    totalViewsLabel: "Umumiy ko‘rishlar",
  },
  legal: {
    privacyTitle: "Maxfiylik siyosati",
    termsTitle: "Foydalanish shartlari",
    cookiesTitle: "Cookie va analitika haqida ma’lumot",
    lastUpdatedNote: "Oxirgi yangilanish sanasi admin tomonidan belgilanadi.",
    editableNotice:
      "Eslatma: Sayt egasi ushbu hujjat matnini o‘z ehtiyojlari va amaldagi qonunchilikka muvofiq istalgan vaqtda tahrirlashi mumkin. Mavjud bo‘lmagan yuridik shaxs yoki manzil ko‘rsatilmagan.",
  },
};

const ru: Messages = {
  brand: {
    owner: "Akmal Jaxonkulov",
    slogan: "Жизнь, мысль и творчество",
    tagline:
      "Это цифровая история моего жизненного пути, размышлений, творчества, поисков и шагов в будущее.",
  },
  nav: {
    home: "Главная",
    about: "Обо мне",
    interests: "Интересы",
    thoughts: "Философия",
    creations: "Стихи и творчество",
    achievements: "Достижения",
    library: "Библиотека",
    principles: "Принципы",
    goals: "Цели",
    annualReviews: "Итоги года",
    gallery: "Фотогалерея",
    guestbook: "Гостевая книга",
    contact: "Контакты",
    more: "Разделы",
    menu: "Меню",
    close: "Закрыть",
    admin: "Админ",
    signIn: "Войти через Google",
    signOut: "Выйти",
  },
  common: {
    comingSoon: "Информация скоро будет добавлена",
    comingSoonDetail:
      "Этот раздел пополняется по мере добавления подлинных материалов в личный архив.",
    readMore: "Читать далее",
    viewAll: "Смотреть все",
    back: "Назад",
    backToHome: "На главную",
    share: "Поделиться",
    shareTelegram: "Поделиться в Telegram",
    copyLink: "Скопировать ссылку",
    copied: "Скопировано",
    views: "Просмотры",
    readingTime: "Время чтения",
    minutes: "мин.",
    published: "Опубликовано",
    updated: "Обновлено",
    writtenOn: "Дата написания",
    allCategories: "Все категории",
    searchPlaceholder: "Поиск...",
    sortNewest: "Сначала новые",
    sortOldest: "Сначала старые",
    sortPopular: "Популярные",
    loading: "Загрузка...",
    errorTitle: "Произошла ошибка",
    errorDescription:
      "При загрузке страницы возникла непредвиденная ошибка. Попробуйте позже.",
    retry: "Повторить",
    notFoundTitle: "Страница не найдена",
    notFoundDescription:
      "Запрашиваемая страница не существует или была перемещена.",
    availableIn: "Доступно на языках:",
    notTranslatedTitle: "Перевод на этот язык пока отсутствует",
    notTranslatedDesc:
      "Текст на другом языке не подставляется автоматически. Вы можете открыть материал на доступном языке:",
    openIn: "Открыть:",
    previous: "Предыдущая",
    next: "Следующая",
    closeModal: "Закрыть",
    page: "Страница",
    of: "из",
    clearFilters: "Сбросить фильтры",
    noResults: "По вашему запросу ничего не найдено.",
    document: "Документ",
    openDocument: "Открыть документ",
  },
  home: {
    eyebrow: "Личный цифровой архив",
    portraitPlaceholder: "Портрет скоро будет добавлен",
    aboutCta: "Обо мне",
    thoughtsCta: "Философские мысли",
    latestArticles: "Последние статьи",
    latestPoems: "Стихи и творчество",
    selectedThoughts: "Избранные размышления",
    featuredAchievements: "Избранные достижения",
    librarySamples: "Из библиотеки",
    galleryPreview: "Фотогалерея",
    connectTitle: "Связь и социальные сети",
    guestbookCta: "Написать в гостевую книгу",
    emptyArchiveNote:
      "Сайт полностью готов к работе. Настоящие статьи, стихи, книги и фотографии будут постепенно публиковаться через панель администратора.",
  },
  about: {
    title: "Обо мне",
    subtitle: "Биография, образование, деятельность и жизненный путь.",
    personalInfo: "Основная информация",
    fullName: "Полное имя",
    birthDate: "Дата рождения",
    birthPlace: "Место рождения",
    origin: "Откуда",
    currentEducation: "Текущее обучение",
    currentActivity: "Текущая деятельность",
    biography: "Биография",
    lifeJourney: "Жизненный путь",
    education: "Образование",
    milestones: "Ключевые этапы",
    projects: "Проекты и работа",
    futureDirections: "Направления будущего",
    notProvidedYet: "Пока не указано",
  },
  interests: {
    title: "Мои интересы",
    subtitle: "Области, формирующие моё мышление и мировоззрение.",
    details: "Подробнее",
  },
  thoughts: {
    title: "Философские размышления",
    subtitle: "Самостоятельные мысли о жизни, человеке, времени, свободе и внутреннем мире.",
    articlesTab: "Статьи",
    shortThoughtsTab: "Короткие мысли",
    allTab: "Все",
    featuredLabel: "Избранное",
    shortThoughtLabel: "Короткая мысль",
  },
  creations: {
    title: "Стихи и творчество",
    subtitle: "Стихотворения, рассказы, эссе и творческие искания.",
    allGenres: "Все жанры",
    genres: {
      poem: "Стихотворение",
      story: "Рассказ",
      essay: "Эссе",
      other: "Другое",
    },
    audioAvailable: "Есть аудио",
    videoAvailable: "Есть видео",
  },
  achievements: {
    title: "Достижения",
    subtitle: "Сертификаты, дипломы, награды и значимые результаты.",
    issuer: "Организация",
    date: "Дата",
    zoomHint: "Увеличить",
    kinds: {
      certificate: "Сертификат",
      diploma: "Диплом",
      award: "Награда",
      competition: "Конкурс",
      olympiad: "Олимпиада",
      project: "Проект",
      other: "Другое",
    },
  },
  library: {
    title: "Моя библиотека",
    subtitle: "Книги, повлиявшие на меня, и список к прочтению.",
    allStatuses: "Все статусы",
    statuses: {
      read: "Прочитано",
      reading: "Читаю сейчас",
      planned: "В планах",
    },
    author: "Автор",
    year: "Год",
    review: "Отзыв и выводы",
    noReview: "Отзыв не добавлен",
  },
  principles: {
    title: "Жизненные принципы",
    subtitle: "Ценности и правила, на которые я опираюсь в жизни.",
  },
  goals: {
    title: "Мои цели",
    subtitle: "Личные, образовательные, профессиональные и долгосрочные планы.",
    allCategories: "Все направления",
    categories: {
      personal: "Личные",
      education: "Образование",
      career: "Профессиональные",
      creative: "Творческие",
      financial: "Финансовые",
      long_term: "Долгосрочные",
    },
    statuses: {
      planned: "Запланировано",
      in_progress: "В процессе",
      completed: "Выполнено",
    },
    startDate: "Начало",
    targetDate: "Срок",
    outcome: "Результат / заметка",
  },
  annualReviews: {
    title: "Итоги года",
    subtitle: "Главные достижения, уроки и планы каждого года.",
    yearSuffix: " — итоги года",
    sections: {
      summary: "Общий итог",
      achievements: "Достигнутые результаты",
      events: "Важные события",
      lessons: "Извлечённые уроки",
      knowledge: "Новые знания",
      completedWork: "Выполненная работа",
      challenges: "Трудности",
      nextYearPlans: "Планы на следующий год",
      photos: "Фотографии года",
    },
  },
  gallery: {
    title: "Фотогалерея",
    subtitle: "Личные фотографии, воспоминания и важные моменты.",
    albums: "Альбомы",
    allPhotos: "Все фото",
    photosCount: "фото",
  },
  contact: {
    title: "Контакты",
    subtitle: "Социальные сети и каналы связи.",
    email: "Электронная почта",
    noContactsYet:
      "Контактные данные скоро будут добавлены через панель администратора.",
    guestbookInvite:
      "Вы также можете оставить отзыв или пожелание в Гостевой книге.",
  },
  guestbook: {
    title: "Гостевая книга",
    subtitle: "Оставьте свои мысли, впечатления и пожелания.",
    privacyNote:
      "Для просмотра сайта вход не требуется. Авторизация через Google используется только для отправки записи и защиты от спама. Профиль гостя не создаётся, email никогда не публикуется.",
    signInWithGoogle: "Подтвердить через Google для комментария",
    signedInAs: "Вы вошли как:",
    signOut: "Выйти",
    nameLabel: "Ваше имя",
    messageLabel: "Сообщение",
    messagePlaceholder: "Напишите ваш отзыв или пожелание...",
    submit: "Отправить",
    submitting: "Отправка...",
    pendingNotice:
      "Ваше сообщение принято! Оно появится на сайте после проверки администратором.",
    oauthNotConfigured:
      "Ключи Google OAuth ещё не настроены на сервере. После настройки отправка комментариев станет доступна.",
    emptyEntries: "Пока нет одобренных записей. Станьте первым.",
    moderationInfo: "Все сообщения проходят модерацию перед публикацией.",
    errorSubmit: "Не удалось отправить сообщение.",
    rateLimitError: "Слишком много попыток. Попробуйте немного позже.",
  },
  footer: {
    explore: "Основное",
    archive: "Архив",
    legal: "Правовая информация",
    privacy: "Политика конфиденциальности",
    terms: "Условия использования",
    cookies: "Cookies и аналитика",
    digitalArchiveNote: "Личный цифровой архив",
    totalViewsLabel: "Всего просмотров",
  },
  legal: {
    privacyTitle: "Политика конфиденциальности",
    termsTitle: "Условия использования",
    cookiesTitle: "Информация о cookies и аналитике",
    lastUpdatedNote: "Дата обновления задаётся владельцем сайта.",
    editableNotice:
      "Примечание: владелец сайта может редактировать этот документ. Несуществующие юридические лица или адреса не указаны.",
  },
};

const en: Messages = {
  brand: {
    owner: "Akmal Jaxonkulov",
    slogan: "Life, Thought & Creation",
    tagline:
      "This is the digital chronicle of my life journey, reflections, creative work, inquiries, and steps toward the future.",
  },
  nav: {
    home: "Home",
    about: "About",
    interests: "Interests",
    thoughts: "Reflections",
    creations: "Poetry & Works",
    achievements: "Achievements",
    library: "Library",
    principles: "Principles",
    goals: "Goals",
    annualReviews: "Annual Reviews",
    gallery: "Gallery",
    guestbook: "Guestbook",
    contact: "Contact",
    more: "Sections",
    menu: "Menu",
    close: "Close",
    admin: "Admin",
    signIn: "Sign in with Google",
    signOut: "Sign out",
  },
  common: {
    comingSoon: "Content will be published soon",
    comingSoonDetail:
      "This section will grow as authentic entries are added to the personal archive.",
    readMore: "Read more",
    viewAll: "View all",
    back: "Back",
    backToHome: "Back to home",
    share: "Share",
    shareTelegram: "Share on Telegram",
    copyLink: "Copy link",
    copied: "Copied",
    views: "Views",
    readingTime: "Reading time",
    minutes: "min",
    published: "Published",
    updated: "Last updated",
    writtenOn: "Written on",
    allCategories: "All categories",
    searchPlaceholder: "Search...",
    sortNewest: "Newest first",
    sortOldest: "Oldest first",
    sortPopular: "Most popular",
    loading: "Loading...",
    errorTitle: "Something went wrong",
    errorDescription:
      "An unexpected error occurred while loading this page. Please try again shortly.",
    retry: "Try again",
    notFoundTitle: "Page not found",
    notFoundDescription:
      "The page you are looking for does not exist or has been moved.",
    availableIn: "Available in:",
    notTranslatedTitle: "Translation not available in this language yet",
    notTranslatedDesc:
      "Content in another language is never substituted automatically. You can read this entry in an available language:",
    openIn: "Open:",
    previous: "Previous",
    next: "Next",
    closeModal: "Close",
    page: "Page",
    of: "of",
    clearFilters: "Clear filters",
    noResults: "No matching entries found.",
    document: "Document",
    openDocument: "Open document",
  },
  home: {
    eyebrow: "Personal Digital Archive",
    portraitPlaceholder: "Portrait coming soon",
    aboutCta: "About me",
    thoughtsCta: "Reflections",
    latestArticles: "Latest Articles",
    latestPoems: "Latest Poetry & Works",
    selectedThoughts: "Selected Philosophical Thoughts",
    featuredAchievements: "Selected Achievements",
    librarySamples: "From My Library",
    galleryPreview: "Photo Gallery",
    connectTitle: "Connect & Social Channels",
    guestbookCta: "Sign the Guestbook",
    emptyArchiveNote:
      "The platform is live and ready. Authentic essays, poetry, books, and photographs will be added over time through the administrator panel.",
  },
  about: {
    title: "About Me",
    subtitle: "Biography, education, endeavors, and life journey.",
    personalInfo: "Personal Information",
    fullName: "Full name",
    birthDate: "Date of birth",
    birthPlace: "Place of birth",
    origin: "Origin",
    currentEducation: "Current education",
    currentActivity: "Current activity",
    biography: "Biography",
    lifeJourney: "Life journey",
    education: "Education",
    milestones: "Key milestones",
    projects: "Work & Projects",
    futureDirections: "Future directions",
    notProvidedYet: "Not provided yet",
  },
  interests: {
    title: "My Interests",
    subtitle: "Subjects that shape my curiosity, thought, and worldview.",
    details: "Details",
  },
  thoughts: {
    title: "Philosophical Reflections",
    subtitle:
      "Independent observations on life, humanity, time, freedom, and the inner world.",
    articlesTab: "Articles",
    shortThoughtsTab: "Short Thoughts",
    allTab: "All",
    featuredLabel: "Featured",
    shortThoughtLabel: "Short thought",
  },
  creations: {
    title: "Poetry & Creative Works",
    subtitle: "Poems, short stories, essays, and literary explorations.",
    allGenres: "All genres",
    genres: {
      poem: "Poem",
      story: "Story",
      essay: "Essay",
      other: "Other",
    },
    audioAvailable: "Audio included",
    videoAvailable: "Video included",
  },
  achievements: {
    title: "Achievements",
    subtitle: "Certificates, diplomas, awards, and milestones.",
    issuer: "Issued by",
    date: "Date",
    zoomHint: "Click to zoom",
    kinds: {
      certificate: "Certificate",
      diploma: "Diploma",
      award: "Award",
      competition: "Competition",
      olympiad: "Olympiad",
      project: "Project",
      other: "Other",
    },
  },
  library: {
    title: "My Library",
    subtitle: "Books that have shaped my thinking and those on my reading list.",
    allStatuses: "All statuses",
    statuses: {
      read: "Read",
      reading: "Reading",
      planned: "Planned",
    },
    author: "Author",
    year: "Year",
    review: "Reflection & Notes",
    noReview: "No review added",
  },
  principles: {
    title: "Life Principles",
    subtitle: "Core values and guiding rules behind everyday choices.",
  },
  goals: {
    title: "Goals",
    subtitle: "Personal, educational, career, creative, and long-term aims.",
    allCategories: "All categories",
    categories: {
      personal: "Personal",
      education: "Education",
      career: "Career",
      creative: "Creative",
      financial: "Financial",
      long_term: "Long-term",
    },
    statuses: {
      planned: "Planned",
      in_progress: "In progress",
      completed: "Completed",
    },
    startDate: "Start date",
    targetDate: "Target date",
    outcome: "Outcome / note",
  },
  annualReviews: {
    title: "Annual Reviews",
    subtitle: "Reflections on accomplishments, lessons, and plans for each year.",
    yearSuffix: " Annual Review",
    sections: {
      summary: "Summary",
      achievements: "Achievements",
      events: "Key Events",
      lessons: "Lessons Learned",
      knowledge: "New Knowledge",
      completedWork: "Completed Work",
      challenges: "Challenges",
      nextYearPlans: "Plans for Next Year",
      photos: "Year Photos",
    },
  },
  gallery: {
    title: "Photo Gallery",
    subtitle: "Personal photographs, memories, and meaningful moments.",
    albums: "Albums",
    allPhotos: "All Photos",
    photosCount: "photos",
  },
  contact: {
    title: "Contact",
    subtitle: "Social channels and official ways to reach out.",
    email: "Email",
    noContactsYet:
      "Contact channels will be added soon through the administrator panel.",
    guestbookInvite:
      "You are also welcome to leave a note in the Guestbook.",
  },
  guestbook: {
    title: "Guestbook",
    subtitle: "Leave a reflection, message, or note.",
    privacyNote:
      "No login is required to browse this site. Google verification is used solely to sign a guestbook entry and reduce spam. No guest profiles are created, and your email address is never displayed publicly.",
    signInWithGoogle: "Verify with Google to leave a note",
    signedInAs: "Verified guest:",
    signOut: "Sign out",
    nameLabel: "Your name",
    messageLabel: "Message",
    messagePlaceholder: "Share a thought or note...",
    submit: "Submit entry",
    submitting: "Submitting...",
    pendingNotice:
      "Your message has been received! It will appear publicly once approved by the administrator.",
    oauthNotConfigured:
      "Google OAuth credentials are not yet configured on the server. Once configured, guestbook submissions will be enabled.",
    emptyEntries: "No approved entries yet. Be the first to leave a note.",
    moderationInfo: "All entries are moderated before publication.",
    errorSubmit: "Could not submit your message.",
    rateLimitError: "Too many attempts. Please wait a moment and try again.",
  },
  footer: {
    explore: "Explore",
    archive: "Archive",
    legal: "Legal",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    cookies: "Cookies & Analytics",
    digitalArchiveNote: "Personal Digital Archive",
    totalViewsLabel: "Total views",
  },
  legal: {
    privacyTitle: "Privacy Policy",
    termsTitle: "Terms of Use",
    cookiesTitle: "Cookies & Analytics Information",
    lastUpdatedNote: "Last updated date is maintained by the site owner.",
    editableNotice:
      "Note: the site owner may revise this text at any time. No fictional legal entities, addresses, or guarantees are stated.",
  },
};

const ALL_MESSAGES: Record<Locale, Messages> = { uz, ru, en };

export function getMessages(locale: Locale): Messages {
  return ALL_MESSAGES[locale] ?? uz;
}
