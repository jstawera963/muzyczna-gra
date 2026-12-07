PROTOTYP APLIKACJI – MUZYCZNA GRA

W paczce jest prototyp PWA z bazą 431 kart z pliku CSV:
- skanowanie QR z kart (kamera),
- dopasowanie linku Spotify do utworu,
- ukryta odpowiedź,
- próba uruchomienia Spotify po wykryciu telefonu ekranem do dołu,
- przycisk awaryjny „Otwórz Spotify”.

WAŻNE OGRANICZENIA TESTU
1. Aparat i czujniki wymagają bezpiecznego kontekstu HTTPS.
2. Na iPhonie Chrome działa na mechanizmach iOS.
3. iOS może zablokować automatyczne otwarcie Spotify wywołane samym ruchem/żyroskopem, bo nie jest to bezpośrednie kliknięcie użytkownika. Dlatego jest też przycisk awaryjny.
4. To prototyp webowy, nie natywna aplikacja App Store.
5. Skaner używa biblioteki jsQR z CDN, więc przy pierwszym uruchomieniu potrzebny jest internet.

JAK URUCHOMIĆ
Najprościej opublikować zawartość folderu na hostingu HTTPS, np. GitHub Pages:
- utworzyć repozytorium GitHub,
- wgrać wszystkie pliki z tego folderu do głównego katalogu,
- w Settings > Pages włączyć publikację z gałęzi main i folderu /(root),
- otworzyć podany adres HTTPS na iPhonie w Chrome.
Na iPhonie można dodać stronę do ekranu początkowego przez menu Udostępnij > Dodaj do ekranu początkowego.

Najpierw testujemy jedną kartę. Jeśli automatyczne przekierowanie po żyroskopie zostanie zablokowane przez iOS, trzeba będzie przejść na aplikację natywną albo użyć krótkiego potwierdzenia dotknięciem ekranu.
