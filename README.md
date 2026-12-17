# Maszynopis (`maszynopis.app`) — Polski asystent pisania książek

Klikalny prototyp MVP polskiej pracowni dla autorów książek (reportaż, powieść, biografia, książki eksperckie) z opcjonalnym trybem **„Redaktor prowadzący”** (opartym na metodyce redaktora z 20-letnim doświadczeniem).

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Następnie otwórz `http://localhost:3000`.

## Co zawiera prototyp
- `/` — strona główna w estetyce pracowni literackiej z próbnym edytorem rozdziału i cennikiem dla autorów w PLN.
- `/pisz` — pracownia książki: lewy panel rozdziałów i osi książki, biała kartka maszynopisu w 4 otoczeniach (Pracownia, Biblioteka, Biel, Noc), polskie metryki wydawnicze (**strony znormalizowane 1800 zzs** i **arkusze wydawnicze 40 000 zzs**) oraz prawy panel **„Redaktor prowadzący”** z zakładkami *Redakcja rozdziału* i *Asystent i konspekt*.
- `/maszynopis` — przegląd całej książki, postęp wobec docelowej objętości, 30-dniowy rytm pisania i eksport całej książki do Markdown lub JSON.
- `src/lib/editorial-playbook.ts` — miejsce na wpisanie własnego dekalogu redaktora książek, zasad gatunkowych i przykładów „przed i po”.
- `DESIGN.md` — zasady systemu projektowego i estetyki.

## Opcjonalne podpięcie modelu AI
Skopiuj `.env.example` do `.env.local` i wpisz `GEMINI_API_KEY` lub `OPENAI_API_KEY`. Analiza AI uruchamia się wyłącznie na kliknięcie użytkownika (recenzja rozdziału, szkielet rozdziału lub pomoc przy blokadzie).
