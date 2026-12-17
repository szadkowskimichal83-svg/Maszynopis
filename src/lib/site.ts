export const SITE = {
  name: "Maszynopis",
  workingTitleNote: "Nazwa robocza",
  tagline: "Asystent pisania książek z okiem redaktora.",
  editorCredential: "redaktora z 20-letnim doświadczeniem",
  editorCredentialNominative: "redaktor z 20-letnim doświadczeniem",
  charsPerStandardPage: 1800, // 1 polska strona znormalizowana maszynopisu
  charsPerPublishingSheet: 40000, // 1 polski arkusz wydawniczy
  pricing: {
    free: {
      name: "Szkicownik",
      priceMonthly: "0 zł",
      note: "Na zawsze, na start książki",
      features: [
        "1 projekt książki i konspekt (do 3 rozdziałów)",
        "Polskie metryki wydawnicze: strony znormalizowane (1800 zzs) i arkusze",
        "Cztery otoczenia pracowni (Pracownia, Biblioteka, Biel, Noc)",
        "Eksport maszynopisu do Markdown i TXT w każdej chwili",
      ],
    },
    author: {
      name: "Autor",
      priceMonthly: "49 zł",
      priceYearly: "449 zł",
      note: "Rozliczenie miesięczne lub roczne (BLIK, Przelewy24, karta)",
      features: [
        "Nielimitowana liczba rozdziałów, projektów książek i notatek badawczych",
        "Tryb „Redaktor prowadzący” — analiza rytmu, otwarć, klisz i spójności rozdziału",
        "Asystent pisania przy blokadzie (plan rozdziału, pytania pogłębiające, praca nad tezą)",
        "Opcjonalna głęboka recenzja AI po polsku (polityka zero-retention)",
        "Eksport całej książki do jednego spójnego pliku gotowego do składu",
      ],
    },
    founding: {
      name: "Pierwsza setka",
      priceOnce: "299 zł",
      note: "Oferta startowa — 12 miesięcy planu Autor + stała zniżka",
      features: [
        "Pełny dostęp do planu Autor przez cały rok pisania książki",
        "Zamrożona cena odnowienia (249 zł/rok na zawsze)",
        "Bezpośredni wpływ na kolejne narzędzia redakcyjne i eksport DOCX/EPUB",
      ],
    },
  },
} as const;
