# PROJEKTWWW

Projekt WWW zrealizowany w technologii Node.js (Express) z bazą danych MySQL (XAMPP) oraz statycznym frontendem (HTML, CSS, JavaScript).

## Wymagania
- Node.js (LTS)
- XAMPP (MySQL, phpMyAdmin)
- Przeglądarka internetowa

## Uruchomienie projektu

### 1. Uruchomienie bazy danych
1. Otworzyć XAMPP Control Panel
2. Uruchomić moduł MySQL
3. Wejść w przeglądarce na adres http://localhost/phpmyadmin
4. Utworzyć nową bazę danych o nazwie `fisherman` z kodowaniem `utf8mb4_unicode_ci`
5. Zaimportować plik `server/db/init.sql` do utworzonej bazy danych

### 2. Konfiguracja środowiska
W katalogu głównym projektu uzupełnić plik `.env`:

PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=fisherman   
JWT_SECRET=jakies_dluzsze_haslo


### 3. Instalacja zależności
W katalogu głównym projektu wykonać polecenie:
npm install

### 4. Uruchomienie serwera
Uruchomić aplikację poleceniem:
npm run dev

Po poprawnym uruchomieniu aplikacja dostępna jest pod adresem:
[http://localhost:3001/index.html]
