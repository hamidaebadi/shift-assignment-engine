# ShiftFlow – Siivoustöiden työvuorosuunnittelu

ShiftFlow on selainpohjainen minidemo, joka helpottaa siivoustilausten jakamista työntekijöille. Sovellus on toteutettu osana Kotovan Software Developer Trainee -rekrytointitehtävää.

## Demo ja lähdekoodi

- **Selain-demo:** [Lisää julkaistun Render-palvelun URL tähän]
- **Lähdekoodi:** [GitHub – shift-assignment-engine](https://github.com/hamidaebadi/shift-assignment-engine)

Demo ei edellytä kirjautumista. Kaikki esimerkkitiedot ovat kuvitteellisia, eikä sovelluksella ole yhteyttä Kotovan järjestelmiin.

## 1. Ratkaistava ongelma

Siivoustöiden päivittäisessä suunnittelussa on huomioitava työntekijöiden saatavuus, jo sovitut työt ja työajan enimmäismäärä. Manuaalinen suunnittelu voi olla aikaa vievää ja johtaa päällekkäisiin varauksiin tai epätasaiseen työkuormaan.

ShiftFlow automatisoi yksiselitteiset työntekijävalinnat ja jättää harkintaa vaativat tilanteet työnjohdon ratkaistaviksi. Tavoitteena on vähentää rutiinityötä säilyttäen työnjohdon päätösvalta.

## 2. Toiminnallisuudet

- Päivän siivoustilausten ja työntekijöiden työkuorman tarkastelu.
- Automaattinen tilausten jakaminen soveltuville työntekijöille.
- Tasatilanteiden tunnistaminen ja ohjaaminen manuaaliseen käsittelyyn.
- Tilausten manuaalinen osoittaminen, uudelleenosoittaminen ja osoituksen poistaminen.
- Soveltuvien työntekijöiden näyttäminen ennen manuaalista valintaa.
- Virhetilanteiden ja osoittamatta jääneiden tilausten näyttäminen.
- Demon palauttaminen alkuperäiseen tilaan.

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

Suunnittelupäivä on 4.12.2026. Ajat esitetään Suomen paikallisessa ajassa.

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

### Vaatimukset

- Node.js 22.12 tai uudempi yhteensopiva versio
- npm ja Git

```bash
git clone https://github.com/hamidaebadi/shift-assignment-engine.git
cd shift-assignment-engine
npm run build
npm start
```

Avaa selaimessa <http://localhost:3000>. Juurihakemiston build-komento asentaa riippuvuudet ja kääntää molemmat sovellukset. Express tarjoilee tuotantokäännetyn React-käyttöliittymän sekä REST-rajapinnan. Tietokantaa tai API-avaimia ei tarvita.

### Kehitystila

Taustajärjestelmä ensimmäisessä terminaalissa:

```bash
cd backend
npm ci
npm run dev
```

Käyttöliittymä toisessa terminaalissa (projektin juuresta):

```bash
cd frontend
npm ci
npm run dev
```

Avaa <http://localhost:5173>. Viten proxy välittää `/api`-pyynnöt taustajärjestelmään porttiin 3000.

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

Esimerkki manuaalisesta osoituksesta:

```bash
curl -X POST http://localhost:3000/api/bookings/104/assign \
  -H 'Content-Type: application/json' \
  -d '{"employeeId":1}'
```

Virheellinen tai sääntöjen vastainen osoitus hylätään. Rajapinta palauttaa virheestä JSON-muotoisen viestin.

## 8. Julkaisu

Sovellus on suunniteltu julkaistavaksi yhtenä Render Web Service -palveluna GitHubin `master`-haarasta.

| Asetus | Arvo |
| --- | --- |
| Runtime | Node |
| Root Directory | Projektin juuri (kenttä tyhjä) |
| Build Command | `npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| TZ | `Europe/Helsinki` |
| NODE_ENV | `production` |

Palvelin käyttää ympäristömuuttujan `PORT` arvoa, tai paikallisesti oletusporttia 3000. Ilmaisen hosting-palvelun mahdollinen kylmäkäynnistys voi hidastaa ensimmäistä sivulatausta.

## 9. Testaus ja laadunvarmistus

Toteutuksessa on huomioitu normaalin työnjaon lisäksi tasatilanteet, saatavuuden puuttuminen, päällekkäiset työt, työaikarajat ja virheelliset manuaaliset osoitukset. Esimerkkiaineisto on suunniteltu havainnollistamaan automaattista työnjakoa, manuaalista käsittelyä ja tilannetta, jossa sopivaa työntekijää ei löydy.

Automaattisia yksikkö- tai integraatiotestejä ei toteutettu aikarajauksen vuoksi. Dokumentaatio ei väitä, että kaikki käyttötapaukset olisi testattu onnistuneesti. Ennen laajempaa käyttöönottoa tulisi varmistaa ainakin työnjakosääntöjen rajatapaukset, rajapinnan virhevastaukset, manuaalisen uudelleenosoituksen eheys sekä käyttöliittymän toiminta selaimessa.

## 10. Rajaukset ja jatkokehitys

Toteutuksen laajuus on rajattu yhteen toimivaan päivittäisen työnjaon käyttötapaukseen. Keskeiset kompromissit:

- Suunnittelu koskee yhtä kiinteää päivää; usean päivän ja vuorokauden ylittävien töiden suunnittelu puuttuu.
- Matka-aikoja, maantieteellistä optimointia, taukoja, osaamisvaatimuksia tai asiakkaiden työntekijätoiveita ei huomioida.
- Tiedot ovat muistissa ja palautuvat lähtötilaan palvelimen käynnistyessä uudelleen. Kaikki demon käyttäjät jakavat saman palvelintilan.
- Kirjautumista, käyttöoikeuksia ja käyttäjäkohtaisia demoistuntoja ei ole toteutettu.
- Automaattinen työnjako ei takaa kokonaisoptimaalista ratkaisua, eikä usean osoituksen käsittelyllä ole tietokantatransaktion kaltaista palautusmekanismia.
- Automaattinen testikattavuus ja käyttöliittymän kattava saavutettavuuden varmistaminen puuttuvat.

Jatkokehityksessä priorisoisin pysyvän tietokannan, työnjakosääntöjen automatisoidut testit, käyttäjäkohtaisen tilan sekä siirtymäaikojen huomioimisen. Nämä parantaisivat luotettavuutta ja käytännön soveltuvuutta todelliseen siivoustyön suunnitteluun.

## 11. Tietosuoja

Sovellus on erillinen demonstraatioympäristö. Se ei sisällä oikeita asiakas- tai työntekijätietoja, luottamuksellista aineistoa eikä integraatioita Kotovan järjestelmiin. Julkiseen demoon ei tule syöttää henkilötietoja tai muuta luottamuksellista tietoa.
