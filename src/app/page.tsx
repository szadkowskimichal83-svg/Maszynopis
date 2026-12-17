import Link from "next/link";
import { SITE } from "@/lib/site";
import { EDITORIAL_PRINCIPLES } from "@/lib/editorial-playbook";
import { LandingDemo } from "@/components/LandingDemo";

const AUDIENCE_PROFILES = [
  {
    tag: "Eksperci i praktycy",
    title: "Chcesz zamienić lata doświadczeń w pierwszą książkę",
    description:
      "Masz wiedzę i historie z pracy, ale nie wiesz, jak rozbić je na spójne rozdziały — i nie chcesz oddawać własnego głosu ghostwriterowi ani generatorowi AI.",
  },
  {
    tag: "Dziennikarze i reportażyści",
    title: "Przechodzisz z krótszych form do długiego maszynopisu",
    description:
      "Potrzebujesz jednego miejsca na konspekt, notatki badawcze, kontrolę stron znormalizowanych i bezlitosne oko redaktora, które wyłapie zadyszkę w 15-stronicowym rozdziale.",
  },
  {
    tag: "Debiutanci i autorzy prozy",
    title: "Utknąłeś po drugim albo trzecim rozdziale",
    description:
      "Zamiast walczyć z pustą kartką w samotności, dostajesz rytm codziennych stron, szkielet sceny oraz konkretne pytania, które pozwalają ruszyć fabułę dalej.",
  },
  {
    tag: "Autorzy wspomnień i biografii",
    title: "Chcesz uporządkować materiał w książkę, którą dobrze się czyta",
    description:
      "Oddzielasz surowy materiał od gotowych rozdziałów, pilnujesz chronologii i konkretu zamiast ogólników — aż do eksportu gotowego maszynopisu.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Czy Maszynopis napisze książkę za mnie jak ChatGPT?",
    a: "Nie — i to jest celowa decyzja. Książki wygenerowane przez AI brzmią płasko, podobnie do siebie i szybko zdradzają brak prawdziwego autora. Nasz asystent pomaga zaplanować rozdział, wyjść z blokady i daje konkretne uwagi redaktorskie na marginesie, ale każde zdanie w książce pozostaje Twoje.",
  },
  {
    q: "Czym to się różni od pisania w Wordzie lub Google Docs?",
    a: "Word świetnie sprawdza się do pism i umów, ale przy 200-stronicowej książce szybko zamienia się w ciężki, nieczytelny plik. W Maszynopisie masz osobny spis rozdziałów ze statusami, oś książki, notatki badawcze przy każdym rozdziale, automatyczne liczenie polskich stron znormalizowanych (1800 zzs) i arkuszy wydawniczych oraz wbudowanego redaktora prowadzącego.",
  },
  {
    q: "Czy moje rozdziały są bezpieczne i czy trenują modele AI?",
    a: "Pełnia praw autorskich należy wyłącznie do Ciebie. Podstawowa analiza stylu, waty słownej, rytmu i otwarć działa w całości lokalnie w przeglądarce — tekst nigdzie nie jest wysyłany. Głębsza recenzja AI uruchamia się wyłącznie na Twoje kliknięcie z polityką zero data retention (bez trenowania modeli).",
  },
  {
    q: "Dlaczego liczycie strony po 1800 znaków ze spacjami?",
    a: "To standard w polskim świecie wydawniczym. Jedna strona znormalizowana maszynopisu to 1800 znaków ze spacjami (zzs), a jeden arkusz wydawniczy to 40 000 zzs (ok. 22 strony). Dzięki temu od pierwszego dnia wiesz dokładnie, jak długa jest Twoja książka w oczach wydawcy.",
  },
  {
    q: "Czy mogę przenieść już rozpoczętą książkę i później ją wyeksportować?",
    a: "Tak. Możesz wkleić gotowe rozdziały z Worda lub Google Docs, podzielić je w spisie treści, a w dowolnym momencie wyeksportować całą książkę jednym kliknięciem do czystego pliku Markdown lub kopii JSON.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#141210]">
      {/* Masthead */}
      <header className="sticky top-0 z-30 border-b border-[#e6dfd4] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-10">
          <div className="flex items-baseline gap-3">
            <Link
              href="/"
              className="font-editorial text-2xl font-medium tracking-[-0.02em] text-[#141210]"
            >
              {SITE.name}
            </Link>
            <span className="hidden font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#786e63] sm:inline">
              Polski asystent pisania książek
            </span>
          </div>

          <nav className="flex items-center gap-6 text-sm">
            <a
              href="#o-co-chodzi"
              className="hidden text-[#4a423a] transition-colors hover:text-[#141210] md:inline"
            >
              O co chodzi
            </a>
            <a
              href="#dla-kogo"
              className="hidden text-[#4a423a] transition-colors hover:text-[#141210] md:inline"
            >
              Dla kogo
            </a>
            <a
              href="#cennik"
              className="hidden text-[#4a423a] transition-colors hover:text-[#141210] md:inline"
            >
              Cennik
            </a>
            <a
              href="#faq"
              className="hidden text-[#4a423a] transition-colors hover:text-[#141210] lg:inline"
            >
              Pytania
            </a>
            <Link
              href="/maszynopis"
              className="text-[#4a423a] transition-colors hover:text-[#141210]"
            >
              Maszynopis
            </Link>
            <Link
              href="/pisz"
              className="bg-[#1c3b2e] px-4 py-2 font-mono-tabular text-xs uppercase tracking-[0.08em] text-[#faf6ee] transition-colors hover:bg-[#142c22]"
            >
              Otwórz pracownię →
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero — fotografia pracowni z książkami + jasna obietnica + próbny fragment */}
      <section className="relative overflow-hidden bg-[#1c1510]">
        <img
          src="/images/hero-library.jpg"
          alt="Drewniane półki z książkami i dębowe biurko w porannym świetle"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(18, 12, 9, 0.88) 0%, rgba(18, 12, 9, 0.72) 54%, rgba(18, 12, 9, 0.48) 100%)",
          }}
        />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-16 sm:px-10 lg:grid-cols-12 lg:gap-12 lg:py-22">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="font-mono-tabular mb-5 text-xs uppercase tracking-[0.18em] text-[#e5b869]">
                Pracownia autora · Asystent pisania książek
              </p>

              <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.02em] text-[#fdfbf7] sm:text-5xl lg:text-[54px]">
                Napisz książkę do końca.{" "}
                <em className="italic text-[#eadbc4]">
                  Z porządkiem w rozdziałach i redaktorem przy biurku.
                </em>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-[1.7] text-[#ebe2d5]">
                Masz pomysł na książkę, ale gubisz się po trzecim rozdziale?{" "}
                <strong className="font-medium text-white">{SITE.name}</strong>{" "}
                to polska pracownia, która prowadzi Cię od konspektu po gotowy
                maszynopis — z polskimi stronami znormalizowanymi, asystentem na
                blokadę i redakcją opartą na warsztacie {SITE.editorCredential}.
              </p>

              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/15 pt-5 font-mono-tabular text-[11px] text-[#ded3c4]">
                <div>
                  <span className="block text-sm font-medium text-[#e5b869]">
                    1800 zzs
                  </span>
                  polskie strony i arkusze
                </div>
                <div>
                  <span className="block text-sm font-medium text-[#e5b869]">
                    0% AI-prozy
                  </span>
                  piszesz własnym głosem
                </div>
                <div>
                  <span className="block text-sm font-medium text-[#e5b869]">
                    20 lat
                  </span>
                  warsztatu redaktorskiego
                </div>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/pisz"
                className="bg-[#faf6ee] px-6 py-3 font-mono-tabular text-xs font-medium uppercase tracking-[0.1em] text-[#1c1510] transition-colors hover:bg-white"
              >
                Otwórz pracownię bez logowania →
              </Link>
              <a
                href="#o-co-chodzi"
                className="font-mono-tabular text-xs uppercase tracking-[0.1em] text-[#f0e5d5] underline decoration-[#e5b869]/60 underline-offset-4 hover:text-white"
              >
                Zobacz, jak to działa ↓
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <LandingDemo />
            <p className="mt-3 inline-block bg-black/55 px-3 py-1.5 font-mono-tabular text-[11px] text-[#f3eadc]">
              Wypróbuj od razu — wklej fragment swojego tekstu lub kliknij
              przykładowy rozdział, żeby zobaczyć uwagi na marginesie.
            </p>
          </div>
        </div>
      </section>

      <main>
        {/* 01 · O co w tym chodzi (w 60 sekund) */}
        <section
          id="o-co-chodzi"
          className="border-b border-[#e6dfd4] bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <div className="mb-12 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#e6dfd4] pb-4">
              <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#1c3b2e]">
                01 · O co w tym chodzi
              </span>
              <span className="font-mono-tabular text-xs text-[#786e63]">
                Nie Word. Nie generator książek z ChatGPT.
              </span>
            </div>

            {/* Krótkie wyjaśnienie kontrastowe */}
            <div className="mb-14 grid grid-cols-1 gap-6 border border-[#e6dfd4] bg-[#fcfaf7] p-6 sm:p-8 lg:grid-cols-3">
              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#786e63]">
                  Problem z Wordem
                </p>
                <p className="mt-2 text-sm leading-[1.7] text-[#4a423a]">
                  Jedna niekończąca się płachta tekstu, w której gubią się
                  notatki, rozdziały i plan całości. Po kilkudziesięciu stronach
                  tracisz panowanie nad książką.
                </p>
              </div>
              <div className="border-t border-[#e6dfd4] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#a82422]">
                  Problem ze zwykłym AI
                </p>
                <p className="mt-2 text-sm leading-[1.7] text-[#4a423a]">
                  Czat AI albo chwali wszystko bezkrytycznie, albo dopisuje za
                  Ciebie gładkie, bezduszne akapity pełne pustych frazesów,
                  których żaden wydawca ani czytelnik nie kupi.
                </p>
              </div>
              <div className="border-t border-[#e6dfd4] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#1c3b2e]">
                  Jak robi to {SITE.name}
                </p>
                <p className="mt-2 text-sm leading-[1.7] text-[#141210]">
                  Daje Ci spokojne biurko z rozdziałami, liczy polskie strony i
                  arkusze, pomaga przełamać blokadę pytaniami i daje konkretną,
                  ludzką redakcję na marginesie.
                </p>
              </div>
            </div>

            {/* 3 kroki + fotografia biurka */}
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
              <div className="space-y-10 lg:col-span-7">
                <div>
                  <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#1c3b2e]">
                    Krok 1 · Struktura i konspekt
                  </p>
                  <h2 className="font-editorial mt-2 text-2xl font-normal tracking-[-0.02em] text-[#141210] sm:text-3xl">
                    Rozpisujesz oś książki i spis rozdziałów
                  </h2>
                  <p className="mt-3 leading-[1.75] text-[#4a423a]">
                    Wybierasz gatunek (reportaż, powieść, książka ekspercka lub
                    biografia), zapisujesz w jednym zdaniu główną oś książki i
                    układasz rozdziały ze statusami (<em>Plan</em>,{" "}
                    <em>W trakcie</em>, <em>W redakcji</em>, <em>Gotowy</em>).
                    Przy każdym rozdziale trzymasz jego własny konspekt i
                    notatki badawcze.
                  </p>
                </div>

                <div className="border-t border-[#e6dfd4] pt-8">
                  <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#b8843b]">
                    Krok 2 · Spokojne pisanie w polskim standardzie
                  </p>
                  <h2 className="font-editorial mt-2 text-2xl font-normal tracking-[-0.02em] text-[#141210] sm:text-3xl">
                    Piszesz stronę po stronie bez szumu
                  </h2>
                  <p className="mt-3 leading-[1.75] text-[#4a423a]">
                    Ustalasz realistyczny cel dzienny (1, 2 albo 3 strony
                    znormalizowane) i docelową objętość książki (np. 180 stron).
                    Na czystej białej kartce w cichej pracowni widzisz postęp w{" "}
                    <strong>stronach (1800 zzs)</strong> i{" "}
                    <strong>arkuszach wydawniczych (40 000 zzs)</strong>.
                  </p>
                </div>

                <div className="border-t border-[#e6dfd4] pt-8">
                  <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#a82422]">
                    Krok 3 · Redaktor prowadzący i asystent
                  </p>
                  <h2 className="font-editorial mt-2 text-2xl font-normal tracking-[-0.02em] text-[#141210] sm:text-3xl">
                    Szlifujesz rozdział i ruszasz dalej, gdy utkniesz
                  </h2>
                  <p className="mt-3 leading-[1.75] text-[#4a423a]">
                    Kiedy skończysz szkic rozdziału albo dopadnie Cię blokada —
                    otwierasz prawy panel. Asystent proponuje konstrukcję pod
                    Twój gatunek i stawia pytania popychające scenę naprzód, a
                    redaktor zaznacza na marginesie to, co{" "}
                    {SITE.editorCredentialNominative} wyciąłby czerwonym
                    ołówkiem.
                  </p>
                </div>
              </div>

              <figure className="lg:col-span-5">
                <div className="overflow-hidden border border-[#e6dfd4]">
                  <img
                    src="/images/desk-editorial.jpg"
                    alt="Dębowe biurko z książkami, białymi kartkami papieru, filiżanką kawy i czerwonym ołówkiem redaktorskim"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 font-mono-tabular text-[11px] leading-relaxed text-[#786e63]">
                  Książka powstaje rozdział po rozdziale. Najpierw surowy
                  materiał na białej kartce, potem chłodne oko redaktora.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 02 · Dla kogo powstał Maszynopis */}
        <section
          id="dla-kogo"
          className="border-b border-[#e6dfd4] bg-[#fcfaf7] py-20"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <div className="mb-10">
              <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#1c3b2e]">
                02 · Dla kogo to jest
              </span>
              <h2 className="font-editorial mt-3 text-3xl font-normal tracking-[-0.02em] text-[#141210]">
                Dla ludzi, którzy chcą napisać swoją książkę naprawdę — własnym
                językiem
              </h2>
            </div>

            <div className="grid grid-cols-1 border border-[#e6dfd4] bg-white md:grid-cols-2">
              {AUDIENCE_PROFILES.map((item, idx) => (
                <div
                  key={item.tag}
                  className={`p-7 sm:p-8 ${
                    idx % 2 === 0 ? "md:border-r md:border-[#e6dfd4]" : ""
                  } ${idx < 2 ? "border-b border-[#e6dfd4]" : ""} ${
                    idx === 2 ? "border-b border-[#e6dfd4] md:border-b-0" : ""
                  }`}
                >
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#a82422]">
                    {item.tag}
                  </p>
                  <h3 className="font-editorial mt-2.5 text-2xl font-normal text-[#141210]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.7] text-[#4a423a]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 03 · Dekalog redaktora prowadzącego */}
        <section
          id="dekalog"
          className="border-b border-[#e6dfd4] bg-white py-20"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 sm:px-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#a82422]">
                03 · Warsztat redaktora prowadzącego
              </span>
              <h2 className="font-editorial mt-3 text-3xl font-normal leading-tight tracking-[-0.02em] text-[#141210]">
                Sześć zasad, według których czytamy Twój maszynopis
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4a423a]">
                Zamiast pustych pochwał dostajesz konkretne cięcia i pytania
                sprawdzone na setkach długich tekstów non-fiction oraz prozy.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[#e6dfd4] border-t border-b border-[#e6dfd4]">
                {EDITORIAL_PRINCIPLES.map((principle) => (
                  <article key={principle.id} className="py-6">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="font-mono-tabular text-xs font-medium text-[#a82422] sm:col-span-1">
                        {principle.number}
                      </div>
                      <div className="sm:col-span-11">
                        <h3 className="font-editorial text-xl font-normal text-[#141210]">
                          {principle.title}
                        </h3>
                        <p className="mt-2 text-sm leading-[1.7] text-[#4a423a]">
                          {principle.description}
                        </p>

                        {principle.exampleBefore && principle.exampleAfter && (
                          <div className="mt-4 grid grid-cols-1 gap-4 border border-[#e6dfd4] bg-[#faf6ef] p-4 text-sm sm:grid-cols-2">
                            <div>
                              <span className="font-mono-tabular block text-[10px] uppercase tracking-[0.14em] text-[#a82422]">
                                Przed redakcją
                              </span>
                              <p className="font-editorial mt-1.5 leading-relaxed text-[#5c5247] line-through decoration-[#a82422]/60">
                                {principle.exampleBefore}
                              </p>
                            </div>
                            <div className="sm:border-l sm:border-[#e6dfd4] sm:pl-4">
                              <span className="font-mono-tabular block text-[10px] uppercase tracking-[0.14em] text-[#1c5a3c]">
                                Po cięciu
                              </span>
                              <p className="font-editorial mt-1.5 leading-relaxed text-[#141210]">
                                {principle.exampleAfter}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 04 · Prawa autorskie i prywatność maszynopisu */}
        <section className="bg-[#1c3b2e] py-20 text-[#faf6ee]">
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
              <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#e5b869]">
                04 · Bezpieczeństwo maszynopisu i prawa autorskie
              </span>
              <span className="font-mono-tabular text-xs text-[#b8ccc1]">
                Twoja książka należy wyłącznie do Ciebie
              </span>
            </div>

            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              <div className="border-t border-[#e5b869]/50 pt-6">
                <p className="font-mono-tabular text-xs uppercase tracking-[0.12em] text-white">
                  Zero trenowania AI na Twojej książce
                </p>
                <p className="mt-3 text-sm leading-[1.75] text-[#d4e2da]">
                  Podstawowa analiza stylu, waty i rytmu działa lokalnie w
                  przeglądarce. Głębsza recenzja AI uruchamia się wyłącznie na
                  Twoje żądanie z gwarancją <em>zero data retention</em>.
                </p>
              </div>

              <div className="border-t border-[#e5b869]/50 pt-6">
                <p className="font-mono-tabular text-xs uppercase tracking-[0.12em] text-white">
                  100% Twojego głosu
                </p>
                <p className="mt-3 text-sm leading-[1.75] text-[#d4e2da]">
                  Asystent nie podmienia Twojego stylu na sztuczne akapity z
                  generatora — podpowiada konstrukcję, zadaje pytania i tnie
                  słabsze miejsca.
                </p>
              </div>

              <div className="border-t border-[#e5b869]/50 pt-6">
                <p className="font-mono-tabular text-xs uppercase tracking-[0.12em] text-white">
                  Eksport całej książki jednym kliknięciem
                </p>
                <p className="mt-3 text-sm leading-[1.75] text-[#d4e2da]">
                  W każdej chwili pobierzesz spójny plik z całym spisem treści i
                  wszystkimi rozdziałami (Markdown lub JSON) — gotowy do
                  dalszego składu lub wysłania wydawcy.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 05 · Cennik */}
        <section
          id="cennik"
          className="border-b border-[#e6dfd4] bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#1c3b2e]">
                  05 · Proste plany dla autorów
                </span>
                <h2 className="font-editorial mt-3 text-3xl font-normal tracking-[-0.02em] text-[#141210]">
                  Koszt jednego spotkania w kawiarni — za cały miesiąc pracy nad
                  książką
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-[#786e63]">
                Płatności w PLN: BLIK · Przelewy24 · karta
              </span>
            </div>

            <div className="grid grid-cols-1 border border-[#e6dfd4] lg:grid-cols-3">
              <div className="flex flex-col justify-between border-b border-[#e6dfd4] bg-white p-8 lg:border-r lg:border-b-0">
                <div>
                  <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#4a423a]">
                    {SITE.pricing.free.name}
                  </p>
                  <p className="font-editorial mt-3 text-4xl font-normal text-[#141210]">
                    {SITE.pricing.free.priceMonthly}
                  </p>
                  <p className="mt-1 font-mono-tabular text-xs text-[#786e63]">
                    {SITE.pricing.free.note}
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-[#e6dfd4] pt-5 text-sm text-[#4a423a]">
                    {SITE.pricing.free.features.map((f) => (
                      <li key={f}>— {f}</li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/pisz"
                  className="mt-8 block border border-[#141210] py-2.5 text-center font-mono-tabular text-xs uppercase tracking-[0.1em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-white"
                >
                  Zacznij pierwszy rozdział
                </Link>
              </div>

              <div className="flex flex-col justify-between border-b border-[#e6dfd4] bg-[#1c3b2e] p-8 text-[#faf6ee] lg:border-r lg:border-b-0">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#e5b869]">
                      {SITE.pricing.author.name}
                    </p>
                    <span className="font-mono-tabular text-[11px] text-[#c8dcd1]">
                      14 dni bez opłat
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <p className="font-editorial text-4xl font-normal text-white">
                      {SITE.pricing.author.priceMonthly}
                    </p>
                    <span className="font-mono-tabular text-xs text-[#c8dcd1]">
                      / mies. (lub {SITE.pricing.author.priceYearly} / rok)
                    </span>
                  </div>
                  <p className="mt-1 font-mono-tabular text-xs text-[#a9c2b4]">
                    {SITE.pricing.author.note}
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm text-[#edf4ef]">
                    {SITE.pricing.author.features.map((f) => (
                      <li key={f}>— {f}</li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/pisz"
                  className="mt-8 block bg-[#faf6ee] py-2.5 text-center font-mono-tabular text-xs font-medium uppercase tracking-[0.1em] text-[#1c1510] transition-colors hover:bg-white"
                >
                  Wypróbuj pracownię →
                </Link>
              </div>

              <div className="flex flex-col justify-between bg-[#fcfaf7] p-8">
                <div>
                  <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#a82422]">
                    {SITE.pricing.founding.name}
                  </p>
                  <div className="mt-3 flex items-baseline gap-2">
                    <p className="font-editorial text-4xl font-normal text-[#141210]">
                      {SITE.pricing.founding.priceOnce}
                    </p>
                    <span className="font-mono-tabular text-xs text-[#4a423a]">
                      / pierwszy rok
                    </span>
                  </div>
                  <p className="mt-1 font-mono-tabular text-xs text-[#786e63]">
                    {SITE.pricing.founding.note}
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-[#e6dfd4] pt-5 text-sm text-[#4a423a]">
                    {SITE.pricing.founding.features.map((f) => (
                      <li key={f}>— {f}</li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/pisz"
                  className="mt-8 block border border-[#141210] py-2.5 text-center font-mono-tabular text-xs uppercase tracking-[0.1em] text-[#141210] transition-colors hover:bg-[#141210] hover:text-white"
                >
                  Przetestuj teraz
                </Link>
              </div>
            </div>

            <p className="mt-4 font-mono-tabular text-xs text-[#786e63]">
              To wczesna wersja pracowni — możesz od razu przetestować spis
              rozdziałów, polskie metryki wydawnicze, analizę redaktora i
              eksport bez zakładania konta.
            </p>
          </div>
        </section>

        {/* 06 · Najczęstsze pytania (FAQ) */}
        <section id="faq" className="bg-[#fcfaf7] py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 sm:px-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#1c3b2e]">
                06 · Najczęstsze pytania
              </span>
              <h2 className="font-editorial mt-3 text-3xl font-normal leading-tight tracking-[-0.02em] text-[#141210]">
                Krótkie, uczciwe odpowiedzi przed startem
              </h2>
            </div>

            <div className="divide-y divide-[#e6dfd4] border-t border-b border-[#e6dfd4] lg:col-span-8">
              {FAQ_ITEMS.map((item) => (
                <div key={item.q} className="py-6">
                  <h3 className="font-editorial text-xl font-normal text-[#141210]">
                    {item.q}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#4a423a]">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Zamknięcie fotograficzne */}
        <section className="relative overflow-hidden bg-[#1c1510]">
          <img
            src="/images/warsaw-shelves.jpg"
            alt="Biblioteka z wysokimi drewnianymi półkami książek, mosiężną lampką i ciepłym światłem z okna"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(22, 15, 10, 0.86) 0%, rgba(22, 15, 10, 0.62) 60%, rgba(22, 15, 10, 0.36) 100%)",
            }}
          />
          <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 py-20 sm:px-10 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#e5b869]">
                Jedna strona dziennie to książka w pół roku
              </p>
              <h2 className="font-editorial mt-3 text-3xl font-normal leading-tight text-[#fdfbf7] sm:text-4xl">
                Otwórz pierwszy rozdział i zobacz, jak dobrze pisze się w cichej
                pracowni z redaktorem na wyciągnięcie ręki.
              </h2>
            </div>
            <Link
              href="/pisz"
              className="shrink-0 bg-[#faf6ee] px-6 py-3 font-mono-tabular text-xs font-medium uppercase tracking-[0.1em] text-[#1c1510] transition-colors hover:bg-white"
            >
              Otwórz pracownię książki →
            </Link>
          </div>
        </section>
      </main>

      {/* Stopka */}
      <footer className="border-t border-[#2c221b] bg-[#16100c] text-[#b9ae9f]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-6 py-8 text-xs sm:flex-row sm:items-center sm:px-10">
          <div className="font-mono-tabular">
            {SITE.name} ({SITE.workingTitleNote.toLowerCase()}) · Polski
            asystent pisania książek · Metodyka {SITE.editorCredential}
          </div>
          <div className="flex items-center gap-6 font-mono-tabular">
            <Link href="/pisz" className="hover:text-white">
              Pracownia
            </Link>
            <Link href="/maszynopis" className="hover:text-white">
              Przegląd maszynopisu i eksport
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
