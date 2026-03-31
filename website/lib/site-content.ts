export type Locale = "en" | "tr";
export type ThemeName = "system" | "sand" | "midnight";
export type LegalPageKey = "privacy" | "terms" | "contact";

export const localeOptions: Locale[] = ["en", "tr"];
export const themeOptions: ThemeName[] = ["system", "sand", "midnight"];

type WorkflowStep = {
  number: string;
  title: string;
  copy: string;
  foot: string;
};

type ReviewPoint = {
  title: string;
  value: string;
  copy: string;
};

type ToneExample = {
  label: string;
  copy: string;
};

type LegalSection = {
  title: string;
  body: string[];
};

type LegalPageCopy = {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
  ctaLabel?: string;
  ctaHref?: string;
};

export type SiteCopy = {
  nav: {
    system: string;
    review: string;
    earlyAccess: string;
    theme: string;
    language: string;
    systemTheme: string;
    sand: string;
    midnight: string;
    english: string;
    turkish: string;
  };
  hero: {
    label: string;
    title: [string, string];
    description: string;
    primaryCta: string;
    secondaryCta: string;
    pills: [string, string, string];
  };
  preview: {
    day: string;
    focus: string;
    title: string;
    subtitle: string;
    tasks: {
      title: string;
      meta: string;
      time: string;
      tone: "accent" | "default" | "muted";
    }[];
    footerLabel: string;
    footerText: string;
  };
  workflow: {
    label: string;
    title: string;
    description: string;
    steps: WorkflowStep[];
  };
  review: {
    label: string;
    title: string;
    description: string;
    panelLabel: string;
    points: ReviewPoint[];
    toneLabel: string;
    toneTitle: string;
    toneDescription: string;
    tones: ToneExample[];
  };
  cta: {
    label: string;
    title: string;
    description: string;
    button: string;
  };
  footer: {
    description: string;
    explore: string;
    legal: string;
    system: string;
    review: string;
    privacy: string;
    terms: string;
    contact: string;
    copyright: string;
  };
  legal: {
    backHome: string;
    privacy: LegalPageCopy;
    terms: LegalPageCopy;
    contact: LegalPageCopy;
  };
};

export const siteCopy: Record<Locale, SiteCopy> = {
  en: {
    nav: {
      system: "System",
      review: "Review",
      earlyAccess: "Early access",
      theme: "Theme",
      language: "Language",
      systemTheme: "System",
      sand: "Sand",
      midnight: "Midnight",
      english: "EN",
      turkish: "TR"
    },
    hero: {
      label: "Daily discipline app",
      title: ["Plan tomorrow today.", "Then follow through."],
      description:
        "Use web or mobile to build tomorrow before the day starts. Add tasks, choose how many minutes before each task should notify you, and keep daily or weekly plans in one simple system.",
      primaryCta: "See the system",
      secondaryCta: "Launch note",
      pills: ["Realistic plans", "Light reminders", "Night review first"]
    },
    preview: {
      day: "Tomorrow / Tuesday",
      focus: "Reminder 15m",
      title: "Tomorrow is already planned.",
      subtitle: "Daily tasks, weekly anchors, and reminder timing set before the day starts.",
      tasks: [
        {
          title: "Deep work block",
          meta: "90 min · notify 20 min before",
          time: "08:30",
          tone: "accent"
        },
        {
          title: "Weekly planning",
          meta: "Tuesday anchor · notify 10 min before",
          time: "18:00",
          tone: "default"
        },
        {
          title: "Streak check",
          meta: "12 day streak · quote enabled",
          time: "21:15",
          tone: "muted"
        }
      ],
      footerLabel: "Night review",
      footerText: "Two late tasks were moved earlier. Tomorrow stays realistic."
    },
    workflow: {
      label: "System",
      title: "Three simple moves.",
      description:
        "The idea is simple: plan in advance, get useful reminders at the right time, and keep consistency visible.",
      steps: [
        {
          number: "01",
          title: "Plan tomorrow in advance.",
          copy:
            "Use web or mobile to add tomorrow's tasks, daily routines, and weekly anchors before the day starts.",
          foot: "You should start the day with the plan already made."
        },
        {
          number: "02",
          title: "Set reminders per task.",
          copy:
            "Choose whether each task should alert you 5, 10, 15, or 30 minutes before it begins, then again at start time if needed.",
          foot: "Useful reminders, not random noise."
        },
        {
          number: "03",
          title: "Keep consistency visible.",
          copy:
            "Track streaks, daily follow-through, weekly planning, and optionally show a short quote or sentence that helps you stay sharp.",
          foot: "Structure first, motivation second."
        }
      ]
    },
    review: {
      label: "Night review",
      title: "The day closes with context.",
      description:
        "Pace should not only tell you what was done. It should also help decide what moves to tomorrow, what gets scheduled earlier, and how your streak keeps going.",
      panelLabel: "What you see",
      points: [
        {
          title: "Tomorrow",
          value: "5 tasks",
          copy: "The next day is shaped before bedtime instead of in the middle of the morning."
        },
        {
          title: "Reminder",
          value: "15 min",
          copy: "Task reminders can be timed differently depending on the task and your preference."
        },
        {
          title: "Streak",
          value: "12 days",
          copy: "Consistency stays visible so the product feels like a discipline system, not only a task list."
        }
      ],
      toneLabel: "Reminder tone",
      toneTitle: "Same product, different voice.",
      toneDescription:
        "Tone can stay soft, balanced, or strict. Short quotes or well-chosen lines can also be layered in without making the product cringe.",
      tones: [
        {
          label: "Soft",
          copy: "Ready to begin your first task?"
        },
        {
          label: "Balanced",
          copy: "Your planned task starts now."
        },
        {
          label: "Strict",
          copy: "You scheduled this. Start now."
        }
      ]
    },
    cta: {
      label: "Launch",
      title: "A cleaner web presence for Pace.",
      description:
        "Separate from the mobile app, easier to ship on Vercel, and simple enough to extend with waitlist, pricing, or screenshots later.",
      button: "Contact us"
    },
    footer: {
      description:
        "A discipline-first planning system that stays calm, structured, and actually usable every day.",
      explore: "Explore",
      legal: "Legal",
      system: "System",
      review: "Night review",
      privacy: "Privacy",
      terms: "Terms",
      contact: "Contact",
      copyright: "Pace. All rights reserved."
    },
    legal: {
      backHome: "Back to home",
      privacy: {
        title: "Privacy Policy",
        intro:
          "Pace is designed to keep personal planning data limited, purposeful, and respectful.",
        updated: "Last updated: March 31, 2026",
        sections: [
          {
            title: "What we collect",
            body: [
              "We may collect basic account details such as your email address, profile preferences, and the planning data you create inside the product.",
              "We do not ask for unnecessary personal information beyond what is required to run the service."
            ]
          },
          {
            title: "How we use it",
            body: [
              "We use your data to authenticate your account, save your plans, generate nightly summaries, and improve the reliability of the product.",
              "We do not sell personal data."
            ]
          },
          {
            title: "Storage and security",
            body: [
              "Data is stored using our application infrastructure and reasonable safeguards are applied to protect access.",
              "No system can promise absolute security, but access is limited to what is needed to operate the service."
            ]
          },
          {
            title: "Your choices",
            body: [
              "You can request account or data deletion by contacting us.",
              "If product practices change materially, this page should be updated."
            ]
          }
        ]
      },
      terms: {
        title: "Terms of Use",
        intro:
          "These terms describe the basic rules for using the Pace website and product previews.",
        updated: "Last updated: March 31, 2026",
        sections: [
          {
            title: "Using the service",
            body: [
              "You agree to use Pace lawfully and in a way that does not interfere with the service or other users.",
              "Access may change as the product evolves from preview to public release."
            ]
          },
          {
            title: "Product changes",
            body: [
              "Features, visuals, and pricing may change over time.",
              "We may update, pause, or discontinue parts of the product without prior notice during early-stage development."
            ]
          },
          {
            title: "Ownership",
            body: [
              "The Pace brand, website, interface design, and original content remain the property of their respective owner.",
              "You may not copy or resell the service or branding without permission."
            ]
          },
          {
            title: "Contact",
            body: [
              "For questions about these terms, please contact us through the contact page."
            ]
          }
        ]
      },
      contact: {
        title: "Contact",
        intro:
          "If you want early access, partnerships, or product updates, this is the right place to reach out.",
        updated: "Reply window: usually within a few business days",
        sections: [
          {
            title: "General",
            body: [
              "For product questions, feedback, or access requests, send an email to hello@pace.app."
            ]
          },
          {
            title: "Partnerships",
            body: [
              "For collaborations, launch support, or product partnerships, use the same address with a short note about your use case."
            ]
          },
          {
            title: "Feedback",
            body: [
              "Useful feedback includes where the product felt unclear, too heavy, or especially helpful."
            ]
          }
        ],
        ctaLabel: "Email hello@pace.app",
        ctaHref: "mailto:hello@pace.app"
      }
    }
  },
  tr: {
    nav: {
      system: "Sistem",
      review: "Gece özeti",
      earlyAccess: "Erken erişim",
      theme: "Tema",
      language: "Dil",
      systemTheme: "Sistem",
      sand: "Kum",
      midnight: "Gece",
      english: "EN",
      turkish: "TR"
    },
    hero: {
      label: "Günlük disiplin uygulaması",
      title: ["Yarını bugünden planla.", "Sonra uygula."],
      description:
        "Web ya da mobil taraftan yarını önceden kur. Görev ekle, her görev için kaç dakika önce bildirim geleceğini seç, günlük ve haftalık planlarını tek sade sistemde tut.",
      primaryCta: "Sistemi gör",
      secondaryCta: "Çıkış notu",
      pills: ["Gerçekçi plan", "Hafif hatırlatmalar", "Gece özeti odaklı"]
    },
    preview: {
      day: "Yarın / Salı",
      focus: "Bildirim 15 dk",
      title: "Yarın bugünden planlanmış durumda.",
      subtitle: "Günlük görevler, haftalık sabitler ve bildirim zamanları gün başlamadan ayarlanır.",
      tasks: [
        {
          title: "Derin çalışma bloğu",
          meta: "90 dk · 20 dk önce bildir",
          time: "08:30",
          tone: "accent"
        },
        {
          title: "Haftalık planlama",
          meta: "Salı sabiti · 10 dk önce bildir",
          time: "18:00",
          tone: "default"
        },
        {
          title: "Seri kontrolü",
          meta: "12 günlük seri · quote açık",
          time: "21:15",
          tone: "muted"
        }
      ],
      footerLabel: "Gece özeti",
      footerText:
        "İki geç görev daha erkene çekildi. Yarın gerçekçi kalıyor."
    },
    workflow: {
      label: "Sistem",
      title: "Üç basit adım.",
      description:
        "Mantık basit: önce planla, doğru zamanda faydalı bildirim al, sonra istikrarı görünür tut.",
      steps: [
        {
          number: "01",
          title: "Yarını önceden planla.",
          copy:
            "Web ya da mobilden ertesi günün görevlerini, günlük rutinlerini ve haftalık sabitlerini gün başlamadan önce kur.",
          foot: "Güne plan yaparak değil, hazır planla başlamalısın."
        },
        {
          number: "02",
          title: "Göreve göre bildirim ayarla.",
          copy:
            "Her görev için 5, 10, 15 ya da 30 dakika önce uyarı ver; istersen başlangıç anında da ikinci bildirim gelsin.",
          foot: "Rastgele gürültü değil, işe yarayan hatırlatma."
        },
        {
          number: "03",
          title: "İstikrarı görünür tut.",
          copy:
            "Seriler, günlük takip, haftalık planlar ve istersen kısa quote veya cümleler görünür kalsın ama ürün cringe olmasın.",
          foot: "Önce yapı, sonra motivasyon."
        }
      ]
    },
    review: {
      label: "Gece özeti",
      title: "Gün bağlamla kapanmalı.",
      description:
        "Pace sadece neyin yapıldığını göstermemeli. Neyin yarına taşınacağını, neyin erkene çekileceğini ve serinin nasıl sürdüğünü de düzgün göstermeli.",
      panelLabel: "Göreceğin şeyler",
      points: [
        {
          title: "Yarın",
          value: "5 görev",
          copy: "Ertesi gün sabah ortasında değil, gece yatmadan önce şekillenir."
        },
        {
          title: "Bildirim",
          value: "15 dk",
          copy: "Göreve ve kullanıcı tercihine göre farklı bildirim zamanları ayarlanabilir."
        },
        {
          title: "Seri",
          value: "12 gün",
          copy: "İstikrar görünür kalır; ürün düz task listesi değil disiplin sistemi gibi hissedilir."
        }
      ],
      toneLabel: "Hatırlatma tonu",
      toneTitle: "Aynı ürün, farklı ses.",
      toneDescription:
        "Yapıyı bozmadan tonu yumuşak, dengeli ya da sert yapabilirsin. İstersen kısa quote ve iyi seçilmiş cümleler de eklenebilir ama ürün cringe olmamalı.",
      tones: [
        {
          label: "Soft",
          copy: "İlk görevine başlamaya hazır mısın?"
        },
        {
          label: "Balanced",
          copy: "Planladığın görev şimdi başlıyor."
        },
        {
          label: "Strict",
          copy: "Bunu sen planladın. Şimdi başla."
        }
      ]
    },
    cta: {
      label: "Çıkış",
      title: "Pace için daha temiz bir web yüzü.",
      description:
        "Mobil uygulamadan ayrı, Vercel'e daha kolay çıkan ve ileride waitlist, pricing ya da screenshot blokları eklenebilecek kadar sade bir yapı.",
      button: "İletişime geç"
    },
    footer: {
      description:
        "Her gün gerçekten kullanılabilecek kadar sakin, düzenli ve disiplin odaklı bir plan sistemi.",
      explore: "Keşfet",
      legal: "Yasal",
      system: "Sistem",
      review: "Gece özeti",
      privacy: "Gizlilik",
      terms: "Şartlar",
      contact: "İletişim",
      copyright: "Pace. Tüm hakları saklıdır."
    },
    legal: {
      backHome: "Ana sayfaya dön",
      privacy: {
        title: "Gizlilik Politikası",
        intro:
          "Pace, kişisel planlama verisini gereğinden fazla toplamadan, amaca uygun ve saygılı şekilde ele almak için tasarlanmıştır.",
        updated: "Son güncelleme: 31 Mart 2026",
        sections: [
          {
            title: "Neleri topluyoruz",
            body: [
              "Hesap oluşturmak ve ürünü çalıştırmak için e-posta adresin, profil tercihlerin ve uygulama içinde oluşturduğun planlama verileri gibi temel bilgiler toplanabilir.",
              "Bunun dışında gereksiz kişisel veri talep etmeyiz."
            ]
          },
          {
            title: "Nasıl kullanıyoruz",
            body: [
              "Veriler hesap doğrulaması, planların kaydedilmesi, gece özetlerinin üretilmesi ve ürün güvenilirliğinin iyileştirilmesi için kullanılır.",
              "Kişisel veri satmayız."
            ]
          },
          {
            title: "Saklama ve güvenlik",
            body: [
              "Veriler uygulama altyapımız üzerinde saklanır ve erişimi korumak için makul güvenlik önlemleri uygulanır.",
              "Hiçbir sistem mutlak güvenlik sözü veremez; ancak erişim yalnızca hizmeti işletmek için gereken kapsamla sınırlandırılır."
            ]
          },
          {
            title: "Senin tercihlerin",
            body: [
              "Hesap veya veri silme talebini bizimle iletişime geçerek iletebilirsin.",
              "Ürün uygulamaları önemli ölçüde değişirse bu sayfa da güncellenmelidir."
            ]
          }
        ]
      },
      terms: {
        title: "Kullanım Şartları",
        intro:
          "Bu şartlar, Pace web sitesi ve ürün önizlemelerinin kullanımına dair temel kuralları açıklar.",
        updated: "Son güncelleme: 31 Mart 2026",
        sections: [
          {
            title: "Hizmetin kullanımı",
            body: [
              "Pace'i hukuka uygun şekilde ve hizmete ya da diğer kullanıcılara zarar vermeyecek biçimde kullanmayı kabul edersin.",
              "Ürün önizleme aşamasından genel kullanıma geçerken erişim koşulları değişebilir."
            ]
          },
          {
            title: "Ürün değişiklikleri",
            body: [
              "Özellikler, görseller ve fiyatlandırma zaman içinde değişebilir.",
              "Erken aşama geliştirme sürecinde ürünün bazı bölümleri önceden haber verilmeksizin güncellenebilir, duraklatılabilir veya kaldırılabilir."
            ]
          },
          {
            title: "Mülkiyet",
            body: [
              "Pace markası, web sitesi, arayüz tasarımı ve özgün içerikler ilgili sahibine aittir.",
              "İzin olmadan hizmeti veya markayı kopyalayamaz ya da yeniden satamazsın."
            ]
          },
          {
            title: "İletişim",
            body: [
              "Bu şartlarla ilgili sorular için iletişim sayfası üzerinden bize ulaşabilirsin."
            ]
          }
        ]
      },
      contact: {
        title: "İletişim",
        intro:
          "Erken erişim, iş birlikleri veya ürün güncellemeleri için bize buradan ulaşabilirsin.",
        updated: "Geri dönüş süresi: genelde birkaç iş günü",
        sections: [
          {
            title: "Genel",
            body: [
              "Ürün soruları, geri bildirim ya da erişim talepleri için hello@pace.app adresine yazabilirsin."
            ]
          },
          {
            title: "İş birlikleri",
            body: [
              "İş ortaklığı, lansman desteği ya da ürün iş birlikleri için aynı adrese kısa kullanım bağlamınla birlikte ulaşabilirsin."
            ]
          },
          {
            title: "Geri bildirim",
            body: [
              "Ürünün nerede gereğinden ağır hissettirdiği, nerede belirsiz kaldığı ya da özellikle faydalı olduğu gibi geri bildirimler bizim için en değerlisidir."
            ]
          }
        ],
        ctaLabel: "hello@pace.app adresine yaz",
        ctaHref: "mailto:hello@pace.app"
      }
    }
  }
};
