# Elokuvanharrastajien ryhmäsovellus

## Product Goal
Full stack verkkosovellus elokuvanharrastajille. Sovelluksessa ryhmät voivat jakaa, kommentoida ja antaa palautetta katsomistaan elokuvista yksityisesti ja julkisesti.

## Ominaisuudet
- Käyttäjätilin luominen, kirjautuminen ja uloskirjautuminen.
- Elokuvien haku ja tietojen tarkastelu TMDB-rajapinnan avulla.
- Ryhmien selaaminen ja luominen.
- Ryhmiin liittyminen ja jäsenyyksien hallinta.
- Ryhmäkohtainen keskustelu.
- Elokuva-arvioiden kirjoittaminen ja tarkastelu.
- Elokuvalistojen hallinta.

## Kuvakaappaukset
Muutama esimerkkikuva sovelluksesta:

### Etusivu
![Etusivu](screenshots/Etusivu.png)

### Kirjautumissivu
![Kirjautumissivu](screenshots/Kirjautumissivu.png)

### Ryhmäsivu
![Ryhmäsivu](screenshots/Ryhm%C3%A4sivu.png)

### Ryhmächat
![Ryhmächat](screenshots/Ryhm%C3%A4chat.png)

## Teknologiat
| Osa-alue | Teknologiat |
|---|---|
| Käyttöliittymä | React, JavaScript, Vite |
| Palvelin | Node.js, Express |
| Tietokanta | PostgreSQL |
| Käyttäjähallinta | JWT, bcrypt, HTTP-evästeet |
| Ulkoinen rajapinta | TMDB API |
| Kontitus | Docker, Docker Compose |
| Pilvipalvelut | Microsoft Azure |
| Testaus | Playwright, k6 |
| Versionhallinta | Git, GitHub |

## Sovelluksen rakenne

- Frontend: Käyttöliittymä Reactilla, kehityksestä ja rakennuksesta vastaa Vite.
- Backend: Node.js- ja Express-palvelin, joka käsittelee API-pyynnöt, käyttäjähallinnan ja sovelluksen toiminnallisuudet.
- Tietokanta: PostgreSQL, johon tallennetaan käyttäjät, ryhmät ja muu sovelluksen data.

  ## Käynnistäminen paikallisesti

### Vaatimukset

Ennen sovelluksen käynnistämistä tarvitset seuraavat työkalut:

- [Node.js](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- TMDB API -tunniste elokuvatietojen hakemista varten

### 1. Kloonaa repositorio

Avaa terminaali ja suorita seuraavat komennot:

```bash
git clone https://github.com/qSakru/web-project.git
cd web-project
```

### 2. Luo ympäristömuuttujat

Kopioi projektin juurihakemistossa oleva `.env.example`-tiedosto uudeksi `.env`-tiedostoksi:

```bash
cp .env.example .env
```

Täydennä `.env`-tiedostoon tarvittavat ympäristömuuttujat. Näihin kuuluvat muun muassa tietokantayhteyden asetukset, JWT-salaisuus sekä TMDB API -tunniste.

TMDB-tunnisteen ympäristömuuttujan nimi on `TMDB_API_RAT`.

### 3. Käynnistä Docker

Varmista, että Docker Desktop on käynnissä. Suorita projektin juurihakemistossa:

```bash
docker compose up --build
```

Komento rakentaa tarvittavat kontit ja käynnistää sovelluksen palvelut.

### 4. Avaa sovellus

Kun palvelut ovat käynnistyneet, sovellus on käytettävissä seuraavista osoitteista:

- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:3000
- **PostgreSQL:** localhost:5432

### 5. Sovelluksen sulkeminen

Voit pysäyttää ja poistaa Docker Compose -palvelut komennolla:

```bash
docker compose down
```
## Testaus
Projektissa on hyödynnetty sekä automaattista että manuaalista testausta

## Playwright E2E-testit
```bash
npx playwright test
```

Tai suoraan käyttöliittymän kautta

```bash
npx playwright test --ui
```
## k6 kuormitustestaus
k6 testaa sovelluksen suorituskykyä simuloimalla useita samanaikaisia käyttäjiä.
Esimerkki kymmenestä virtuaalikäyttäjästä 30 sek ajalta:

```bash
k6 run --vus 10 --duration 30s load-tests/groups.js
```
### Manuaalinen testaus

Sovelluksen toiminnallisuuksia on testattu manuaalisesti muun muassa seuraavilla tavoilla:

- Käyttäjätilin luominen ja kirjautuminen.
- Ryhmien luominen, selaaminen ja niihin liittyminen.
- Ryhmien jäsenyyksien hallinta.
- Ryhmäkeskustelun viestien lähettäminen ja poistaminen.
- API-rajapintojen toiminnan tarkistaminen Thunder Clientillä.

  


## Scrum-tiimi ja työskentelytavat
- Product Owner: [???]
- Scrum Master: [Sakaria Poutiainen]
- Kehittäjät: [Sakaria Poutiainen, Niklas Soppela ja Tommi Savela]
- Sprintin pituus: 1 viikko

## Dokumentit
- [Vaatimusmäärittely](docs/vaatimusmäärittely.md)
- [Tekninen määrittely](docs/tekninenmäärittely.md)
- [Definition of Done](docs/definition-of-done.md)
- [Sprint 1:n tavoite ja muistiot](docs/sprints/sprint-1.md)

## Työn seuranta
- [Elokuvapalvelu – Scrum](https://github.com/users/qSakru/projects/2/views/2)
