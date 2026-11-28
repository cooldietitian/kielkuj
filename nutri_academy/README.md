# Nutri Academy — prototyp

To jest pierwsza, demonstracyjna wersja platformy edukacyjnej Nutri Academy.

## Uruchomienie lokalne

Wymagany Node.js (zalecana wersja LTS).

```bash
npm install
npm run dev
```

Otwórz adres pokazany przez Vite (zwykle http://localhost:5173).

## Publikacja na Netlify

1. Rozpakuj projekt.
2. Umieść pliki repozytorium na GitHub.
3. W Netlify wybierz „Add new site” → „Import an existing project”.
4. Wskaż repozytorium.
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Wybierz Deploy.

## Co działa w prototypie

- Responsywny panel i menu nawigacyjne.
- Strona startowa.
- Drzewo kategorii i podkategorii.
- Przykładowe artykuły z sekcjami.
- Wyszukiwanie materiałów i filtrowanie poziomu.
- Widoki „Moje kursy” i „Zapisane” jako makiety.

## Czego jeszcze nie ma

To nie jest jeszcze produkcyjny system kursowy. Nie ma prawdziwego logowania, bazy danych, zakupów, abonamentów, płatności, panelu administratora ani zabezpieczenia treści dla kupujących. Te funkcje należy wdrożyć przed przyjmowaniem płatności. Nie umieszczaj prawdziwych danych klientów w tej wersji.

## Następny etap

Podłączenie Supabase: uwierzytelnianie, tabele kursów i materiałów, role administrator/kursant oraz polityki Row Level Security. Następnie integracja płatności przez operatora obsługującego Polskę i webhooki po stronie serwera.
Wersja testowa panelu administratora.
