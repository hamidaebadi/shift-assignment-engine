# ShiftFlow – Siivoustöiden työvuorosuunnittelu

ShiftFlow on selainpohjainen minidemo, joka helpottaa siivoustilausten jakamista työntekijöille. Sovellus on toteutettu osana Kotovan Software Developer Trainee -rekrytointitehtävää.

## Demo ja lähdekoodi

- **Selain-demo:** [https://shift-assignment-engine.onrender.com/]
- **Lähdekoodi:** [GitHub – shift-assignment-engine](https://github.com/hamidaebadi/shift-assignment-engine)

## 1. Ratkaistava ongelma

Siivoustöiden päivittäisessä suunnittelussa on huomioitava työntekijöiden saatavuus, jo sovitut työt ja työajan enimmäismäärä. Manuaalinen suunnittelu voi olla aikaa vievää ja johtaa päällekkäisiin varauksiin tai epätasaiseen työkuormaan.

ShiftFlow automatisoi yksiselitteiset työntekijävalinnat ja jättää harkintaa vaativat tilanteet työnjohdon ratkaistaviksi. Tavoitteena on vähentää rutiinityötä säilyttäen työnjohdon päätösvalta.

## 2. Toiminnallisuudet

- Päivän siivoustilausten ja työntekijöiden työkuorman tarkastelu.
- Automaattinen tilausten jakaminen soveltuville työntekijöille.
- Tasatilanteiden tunnistaminen ja ohjaaminen manuaaliseen käsittelyyn.
- Tilausten manuaalinen osoittaminen, uudelleenosoittaminen ja osoituksen poistaminen.
- Virhetilanteiden ja osoittamatta jääneiden tilausten näyttäminen.
- 
## 3. Työnjakologiikka

Sovellus käyttää sääntöpohjaista, hybridimuotoista työnjakoa. Tilaukset käsitellään alkamisajan mukaisessa järjestyksessä ja saman alkamisajan tapauksessa tunnisteen mukaisessa järjestyksessä.

Työntekijä soveltuu tilaukseen, kun:

- työntekijä ja tilaus ovat aktiivisia;
- koko tilauksen aikaväli sisältyy yhteen työntekijän saatavuusjaksoon;
- tilaus ei ole päällekkäinen työntekijän muiden voimassa olevien töiden kanssa;
- tilauksen lisääminen ei ylitä päivittäistä työaikarajaa.

Jo osoitettuja tilauksia ei osoiteta automaattisesti uudelleen. Peruutetut työt eivät kasvata työkuormaa eivätkä estä uusia töitä. Myös suunnittelun aikana tehdyt alustavat automaattiset osoitukset huomioidaan seuraavien tilausten käsittelyssä.

| Tilanne | Lopputulos |
| --- | --- |
| Yksi soveltuva työntekijä | Automaattinen osoitus |
| Useita soveltuvia, yhdellä pienin työkuorma | Automaattinen osoitus vähiten kuormitetulle |
| Usealla sama pienin työkuorma | Manuaalinen käsittely (`NEEDS_REVIEW`) |
| Ei soveltuvia työntekijöitä | Tilaus jää osoittamatta (`UNASSIGNED`) |

Työkuorma lasketaan osoitettujen töiden kestosta minuutteina. Manuaalisessa osoituksessa tarkistetaan samat soveltuvuussäännöt uudelleen. Algoritmi on ahne (greedy), eikä se takaa koko päivän globaalisti optimaalista työnjakoa.

## 4. Demon käyttö

1. Avaa selain-demo. Näet neljä kuvitteellista työntekijää ja kuusi siivoustilausta.
2. Valitse **Generate plan**. Sovellus osoittaa yksiselitteiset tilaukset automaattisesti.
3. Tarkastele **Needs review** -tilauksia ja valitse **Assign** sopivan työntekijän valitsemiseksi.
4. Tarkastele osoittamatta jääneitä tilauksia. Jos soveltuvia työntekijöitä ei ole, osoitusta ei voi vahvistaa.
5. Kokeile tarvittaessa uudelleenosoittamista (**Reassign**) tai osoituksen poistamista.
6. Palauta lähtötilanne valitsemalla **Reset demo**.

### Esimerkkiaineisto

Suunnittelupäivä on 4.12.2026

| Tilaus | Aika | Odotettu tulos ensimmäisen suunnittelun jälkeen |
| --- | --- | --- |
| #101 | 08.00–10.00 | Valmiiksi osoitettu Annalle |
| #102 | 09.00–11.00 | Automaattisesti Lauralle |
| #103 | 11.00–13.00 | Automaattisesti Mikalle |
| #104 | 13.00–15.00 | Manuaalinen valinta Annan ja Mikan välillä |
| #105 | 16.00–18.00 | Automaattisesti Mikalle |
| #106 | 18.00–20.00 | Ei soveltuvaa työntekijää |

Tulokset kuvaavat suunniteltua toimintaa alkuperäisellä esimerkkiaineistolla, eivät dokumentoitua testiajoa.

## 5. Teknologiat ja arkkitehtuuri

| Osa | Teknologia |
| --- | --- |
| Käyttöliittymä | React, TypeScript, Vite, CSS, Lucide React |
| Palvelin | Node.js, Express, TypeScript |
| Rajapinta | REST, JSON |
| Tietojen säilytys | Palvelimen muisti (in-memory) |
| Versionhallinta | Git ja GitHub |
| Julkaisutapa | Yksi Node.js-verkkopalvelu (Render) |

Taustajärjestelmä on kerroksellinen, Domain-Driven Design -periaatteista vaikutteita saanut modulaarinen kokonaisuus. Liiketoimintasäännöt on erotettu HTTP-rajapinnasta ja käyttöliittymästä. Tämä helpottaa sääntöjen muuttamista ja myöhempää testaamista.

```mermaid
flowchart TD
    UI[React-käyttöliittymä] --> API[Express REST API]
    API --> APP[ShiftPlanningService]
    APP --> DOMAIN[AssignmentEngine ja domain-mallit]
    APP --> DATA[DemoData / in-memory]
```

```text
shift-assignment-engine/
├── backend/
│   └── src/
│       ├── api/routes/
│       ├── application/
│       ├── domain/
│       │   ├── entities/
│       │   ├── services/
│       │   ├── types/
│       │   └── valueObjects/
│       ├── infrastructure/data/
│       ├── app.ts
│       └── server.ts
├── frontend/
│   └── src/
│       ├── components/
│       ├── services/
│       ├── types/
│       └── App.tsx
├── package.json
└── README.md
```

Domain-kerros sisältää työntekijän (`Employee`), siivoustilauksen (`CleaningBooking`), saatavuusjakson (`AvailabilityPeriod`) ja työnjakomoottorin (`AssignmentEngine`). Sovelluskerros koordinoi käyttötapauksia ja ylläpitää demon tilaa. Infrastruktuurikerros muodostaa esimerkkiaineiston.

## 6. Paikallinen käynnistys

## Sovelluksen käynnistäminen Dockerilla

Docker on suositeltu tapa käynnistää ja kokeilla sovellusta paikallisesti. Sovellus on paketoitu yhteen Docker-konttiin, joka sisältää React-käyttöliittymän, Express-palvelimen sekä työvuorojen automaattisen suunnittelulogiikan.

### Vaatimukset

- Docker Engine tai Docker Desktop
- Docker Compose V2
- Git

Node.js:n tai npm:n erillistä asentamista ei tarvita.

### Käynnistysohjeet

Kloonaa projektin lähdekoodi:

```bash
git clone https://github.com/hamidaebadi/shift-assignment-engine.git
cd shift-assignment-engine
```

Rakenna ja käynnistä sovellus:

```bash
docker compose up --build -d
```

Avaa sovellus selaimessa osoitteessa:

http://localhost:3000

Ensimmäinen käynnistys saattaa kestää muutaman minuutin riippuvuuksien lataamisen ja sovelluksen kääntämisen vuoksi.

### Lokit ja sovelluksen pysäyttäminen

Sovelluksen lokien tarkastelu:

```bash
docker compose logs -f app
```

Sovelluksen pysäyttäminen ja kontin poistaminen:

```bash
docker compose down
```

### Docker-toteutus

Sovelluksen Dockerfile hyödyntää monivaiheista rakennusprosessia (multi-stage build). Käyttöliittymä ja taustajärjestelmä käännetään erillisissä rakennusvaiheissa, minkä jälkeen lopulliseen Docker-kuvaan kopioidaan ainoastaan käännetty sovellus ja tuotantoympäristössä tarvittavat riippuvuudet.

Sovellus suoritetaan kontissa ilman pääkäyttäjän oikeuksia.

Erillistä tietokantaa tai ympäristömuuttujien määrittämistä ei tarvita. Demoaineisto tallennetaan palvelimen muistiin, joten tehdyt muutokset palautuvat alkuperäiseen tilaan palvelimen uudelleenkäynnistyksen yhteydessä.

## 7. REST-rajapinta

| Metodi | Polku | Kuvaus |
| --- | --- | --- |
| GET | `/api/dashboard` | Päivän suunnittelutilanne |
| GET | `/api/employees` | Työntekijät ja työkuormat |
| GET | `/api/bookings` | Siivoustilaukset |
| POST | `/api/plan` | Automaattinen työnjako |
| GET | `/api/bookings/:bookingId/eligible-employees` | Soveltuvat työntekijät |
| POST | `/api/bookings/:bookingId/assign` | Manuaalinen osoitus tai uudelleenosoitus |
| DELETE | `/api/bookings/:bookingId/assignment` | Osoituksen poistaminen |
| POST | `/api/reset` | Demon palauttaminen |
| GET | `/api/health` | Palvelun tilatarkistus |


## 8. Testaus ja laadunvarmistus

Toteutuksessa on huomioitu normaalin työnjaon lisäksi tasatilanteet, saatavuuden puuttuminen, päällekkäiset työt, työaikarajat ja virheelliset manuaaliset osoitukset. Esimerkkiaineisto on suunniteltu havainnollistamaan automaattista työnjakoa, manuaalista käsittelyä ja tilannetta, jossa sopivaa työntekijää ei löydy.

Automaattisia yksikkö- tai integraatiotestejä ei toteutettu aikarajauksen vuoksi. Dokumentaatio ei väitä, että kaikki käyttötapaukset olisi testattu onnistuneesti.

## 9. Rajaukset ja jatkokehitys

Toteutuksen laajuus on rajattu yhteen toimivaan päivittäisen työnjaon käyttötapaukseen. Keskeiset kompromissit:

- Suunnittelu koskee yhtä kiinteää päivää; usean päivän ja vuorokauden ylittävien töiden suunnittelu puuttuu.
- Matka-aikoja, maantieteellistä optimointia, taukoja, osaamisvaatimuksia tai asiakkaiden työntekijätoiveita ei huomioida.
- Tiedot ovat muistissa ja palautuvat lähtötilaan palvelimen käynnistyessä uudelleen. Kaikki demon käyttäjät jakavat saman palvelintilan.
- Kirjautumista, käyttöoikeuksia ja käyttäjäkohtaisia demoistuntoja ei ole toteutettu.
- Automaattinen työnjako ei takaa kokonaisoptimaalista ratkaisua, eikä usean osoituksen käsittelyllä ole tietokantatransaktion kaltaista palautusmekanismia.
- Automaattinen testikattavuus ja käyttöliittymän kattava saavutettavuuden varmistaminen puuttuvat.


