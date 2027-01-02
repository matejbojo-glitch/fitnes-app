# Moj trening: navodila za objavo

**Stanje 29. 12. 2026:** 1. in 2. del sta opravljena, aplikacija je objavljena in povezana s Supabase.

Ukaze zaženi v PowerShellu v mapi projekta, enega za drugim.

---

## 1. del: GitHub

### 1.1 Pripravi Git
Naslov `noreply` skrije tvojo pravo e-pošto v javni zgodovini.

```powershell
git init -b main
```
```powershell
git config user.name "matejbojo-glitch"
```
```powershell
git config user.email "226274083+matejbojo-glitch@users.noreply.github.com"
```

### 1.2 Shrani prvo različico
```powershell
git add .
```
```powershell
git status --short
```
Na seznamu **ne sme** biti mape `private/` ali datoteke `.env.local`. Če je vse v redu:

```powershell
git commit -m "Prva razlicica aplikacije"
```

### 1.3 Ustvari repozitorij in pošlji kodo
Repozitorij bo **javen**, kar je pri brezplačnem računu pogoj za GitHub Pages.

```powershell
gh repo create fitnes-app --public --source . --remote origin --push
```

### 1.4 Vklopi GitHub Pages
Prva samodejna objava bo verjetno rdeča (neuspešna), ker Pages takrat še ni vklopljen. To je pričakovano.

```powershell
gh api -X POST repos/matejbojo-glitch/fitnes-app/pages -f build_type=workflow
```
Enako lahko narediš na spletu: **Settings > Pages > Source > GitHub Actions**.

Znova zaženi objavo:

```powershell
gh workflow run pages.yml
```

### 1.5 Preveri
Na https://github.com/matejbojo-glitch/fitnes-app/actions počakaj na zeleno kljukico. Aplikacija bo na:

**https://matejbojo-glitch.github.io/fitnes-app/**

---

## 2. del: Supabase

### 2.1 Ustvari projekt
1. Odpri https://supabase.com/dashboard in izberi **New project**.
2. Ime: `fitnes-app`. Regija: v EU, na primer Frankfurt.
3. Ustvari močno geslo baze in ga shrani v upravitelja gesel. V aplikacijo ga ne vpisuješ.
4. Počakaj, da je projekt pripravljen.

### 2.2 Ustvari tabelo in varnostna pravila
1. Odpri **SQL Editor** in novo poizvedbo.
2. Prilepi celotno vsebino datoteke `supabase/schema.sql` in klikni **Run**.
3. V **Table Editor** mora biti tabela `records` z vklopljenim RLS. Pravila poskrbijo, da vsak uporabnik vidi samo svoje podatke.

### 2.3 Nastavi naslove za prijavo
Pod **Authentication > URL Configuration**:

- **Site URL:** `https://matejbojo-glitch.github.io/fitnes-app/`
- **Redirect URLs**, dodaj oba:
  - `https://matejbojo-glitch.github.io/fitnes-app/`
  - `http://localhost:5173/`

### 2.4 Kopiraj povezovalna podatka
- **Project URL:** gumb **Connect** na vrhu projekta. Oblika: `https://xxxx.supabase.co`
- **Publishable key:** **Settings > API Keys**. Začne se s `sb_publishable_`

Ključa, ki se začne s `sb_secret_`, in starega ključa `service_role` nikoli ne uporabi v aplikaciji ali na GitHubu.

### 2.5 Poveži aplikacijo na spletu
V narekovaje vpiši svoja podatka:

```powershell
gh variable set VITE_SUPABASE_URL --body "TVOJ_PROJECT_URL"
```
```powershell
gh variable set VITE_SUPABASE_PUBLISHABLE_KEY --body "TVOJ_PUBLISHABLE_KEY"
```
```powershell
gh workflow run pages.yml
```
Po zeleni kljukici osveži aplikacijo. Odpreti se mora prijava.

### 2.6 Poveži še aplikacijo na računalniku
Ta korak potrebuješ le za nadaljnji razvoj. Če imaš na http://localhost:5173 že vpisane treninge, **najprej** v Profilu prenesi varnostno kopijo.

```powershell
Copy-Item .env.example .env.local
```
```powershell
notepad .env.local
```
Vpiši isti vrednosti, shrani in ponovno zaženi `npm run dev`.

### 2.7 Ustvari račun
1. V objavljeni aplikaciji izberi **Ustvari račun**.
2. Povezavo v potrditvenem sporočilu odpri v istem brskalniku.
3. Če potrditev uspe, a nisi prijavljen(a), se prijavi z e-pošto in geslom.

**Pomembno:** vgrajena pošta Supabase pošilja samo na naslove članov tvoje organizacije Supabase in zelo omejeno na uro. Zato uporabi isti e-naslov kot za Supabase. Drugo osebo dodaš pod **Authentication > Users > Add user > Create new user**, kjer označiš samodejno potrditev e-pošte. Za odprto registracijo potrebuješ lasten SMTP.

Ko imajo račun vsi, ki ga potrebujejo, pod **Authentication > Sign In / Providers** izklopi **Allow new users to sign up**.

### 2.8 Uvozi program
Na zavihku **Program** izberi **Uvozi datoteko** in datoteko `private/program.json`. Program se shrani v tvoj račun, zato ga na drugih napravah ne uvažaš znova. Če imaš varnostno kopijo, uvozi njo. Podatke, ki so na isti napravi nastali pred prijavo, aplikacija sama ponudi za prenos v račun.

### 2.9 Preveri
1. Vpiši testno količino vode. V **Profilu** mora pisati »Shranjeno v oblak«.
2. Prijavi se še na telefonu. Vnos mora biti viden tudi tam.
3. Izbriši testni vnos.

---

## 3. del: Telefon
- **Android (Chrome):** meni ⋮ > **Dodaj na začetni zaslon**
- **iPhone (Safari):** Deli > **Dodaj na začetni zaslon**

## Računalnik
Odpri https://matejbojo-glitch.github.io/fitnes-app/ in se prijavi z istim računom kot na telefonu. Na širokem zaslonu se pokažeta stranski meni in postavitev v več stolpcih.

Za svoje okno in ikono v levem meniju ali na prijavnem zaslonu pritisni **Namesti na namizje**. Če brskalnik namestitve ne ponudi sam, se pokažejo koraki. Spletna različica se posodablja sama. Podatke z ure še vedno prenaša telefon.

## Poznejše spremembe
```powershell
git add .
```
```powershell
git commit -m "Opis spremembe"
```
```powershell
git push
```
Objava se zažene samodejno.

## Če se zatakne
| Težava | Rešitev |
|---|---|
| Rdeč križec v Actions | Preveri korak 1.4, nato znova `gh workflow run pages.yml` |
| Ni prijave, podatki so »samo na tej napravi« | Preveri imeni spremenljivk (2.5) in znova zaženi objavo |
| Potrditveno sporočilo ne pride | Preveri neželeno pošto in opombo pri 2.7 |
| Povezava iz e-pošte vodi drugam | Preveri naslova v 2.3, tudi poševnico na koncu |
| »Brez povezave z oblakom« | Preveri, ali je bil SQL zagnan (2.2) in ali projekt ni zaustavljen |

Supabase brezplačni projekt po približno tednu nizke uporabe zaustavi. Prej pošlje opozorilo, projekt pa lahko v nadzorni plošči znova zaženeš.

## Katalog vaj

Zavihek **Vaje** vsebuje vaje po mišičnih skupinah s slovenskimi opisi. Izbrane vaje dodaš v obstoječ ali nov trening.

- Vaje so v datotekah `catalog/*.txt`, ena na vrstico: `ime|angleško ime|oprema|pomožne mišice|številka videa|serije x ponovitve/počitek|opis`.
- Po spremembi zaženi `node catalog/build.mjs`, ki sestavi `src/catalog.json`.
- Videi se predvajajo s strani [wger.de](https://wger.de) in potrebujejo internetno povezavo. Avtor in licenca (CC BY-SA 4.0) sta izpisana pod vsakim videom, podatki o virih so v `catalog/videos.json`.
- Vaje brez takega videa imajo posnetek z YouTuba, oznake so v `catalog/youtube.json`. Če posnetek izgine, tam vpiši drugega in znova zaženi `node catalog/build.mjs`. Predvaja se v YouTubovem predvajalniku.
- Med treningom se video pokaže pri vaji. Z gumboma **Video** in **Slike** izbereš prikaz, še en dotik istega gumba ga skrije.
- Vsaka vaja ima 5 do 7 slik z opisi, ki delujejo brez povezave. V aplikaciji za Android so nameščene, v brskalniku se shranijo ob prvem obisku: najprej vaje iz tvojega programa, ostale, ko telefon ni na mobilnih podatkih. Če se video v 6 sekundah ne naloži ali ni povezave, se slike pokažejo same. Besedila so v `src/koraki.json`, vse risbe in opise osveži `node catalog/koraki/vse.mjs` (risbe in opisi so v `catalog/koraki/` in `catalog/risbe.mjs`). Fotografije so izrezi iz videov z wger.de in ostajajo pod licenco CC BY-SA 4.0.

## Športna ura (Android)

Podatke ure prenaša aplikacija za Android prek Health Connecta. Preneseni podatki se shranijo v tvoj račun in so vidni tudi v spletni različici.

### Namestitev
1. Na telefonu odpri https://github.com/matejbojo-glitch/fitnes-app/releases/latest in prenesi `moj-trening.apk`.
2. Odpri datoteko. Android opozori, da aplikacija ni iz Trgovine Play; dovoli namestitev iz brskalnika.
3. Prijavi se z istim računom kot na spletu. Staro bližnjico spletne aplikacije lahko odstraniš z začetnega zaslona.

Potrebuješ Android 9 ali novejši, za Garmin pa Android 14. Na nekaterih starejših telefonih moraš najprej namestiti Health Connect iz Trgovine Play.

### Povezava
1. **Garmin Connect:** v nastavitvah poišči **Povezane aplikacije > Health Connect** in dovoli vse vrste podatkov. Druge ure povežeš v njihovi aplikaciji.
2. **Moj trening:** Profil > **Športna ura** > **Poveži s Health Connectom** in dovoli vse, tudi pretekle podatke.
3. Po treningu počakaj, da se ura uskladi s svojo aplikacijo, nato odpri Moj trening. Prenos se zažene ob odprtju, ročno pa z gumbom **Prenesi zdaj**.

### Kaj se prenese
- Treningi, utrip, kalorije, razdalja, koraki, spanec s fazami, teža in telesna maščoba.
- Če jih ura pošlje v Health Connect, tudi HRV, kisik v krvi, dihanje in VO2 max. Garmin jih po dostopnih podatkih ne pošilja, prav tako ne Body Battery, stresa, obremenitve treninga in poti GPS.
- Trening z ure, ki se vsaj polovico časa prekriva s treningom v aplikaciji, se mu pripiše in nima ločenega vnosa.

### Nova različica
Ob spremembi kode GitHub sam preizkusi in objavi novo različico.

- **Vsebina** (zasloni, vaje, popravki) se posodobi sama. Aplikacija jo prenese ob odprtju, veljati pa začne ob naslednjem zagonu ali z gumbom **Uporabi** na začetnem zaslonu. Če se nova vsebina ne zažene pravilno, se aplikacija vrne na prejšnjo.
- **Android del** (dovoljenja, povezava z uro, knjižnice Capacitor) potrebuje novo namestitev. Aplikacija takrat pokaže **Na voljo je nova različica**; prenesi jo in namesti čez staro.
- Različico in ročno preverjanje najdeš v Profilu pod **Preveri posodobitve**.

Kdaj je potrebna nova namestitev, določi oznaka iz `android/jedro.mjs`, ki se spremeni z Android delom.

**Podpisni ključ:** datoteki `private/trening.p12` in `private/trening-geslo.txt` varno shrani še drugam in ju nikoli ne objavi. Brez njiju novih različic ni mogoče namestiti čez staro.

## Jedilnik

Vsak uporabnik ima na zavihku **Jedilnik** svoj jedilnik.

1. Izberi **Kopiraj za ChatGPT** in besedilo prilepi v pogovor. Vsebuje pravila zapisa in trenutni jedilnik.
2. S ChatGPT se dogovori o spremembah in kopiraj končni jedilnik.
3. V aplikaciji izberi **Prilepi nov jedilnik**, nato **Preglej** in **Shrani**.

Prilepiš lahko tudi besedilo ali tabelo iz e-pošte. Vrstica `Velja od: 5. 1. 2027` določi začetek; do takrat velja prejšnji jedilnik. Brez nje velja od danes. Prejšnji jedilniki ostanejo shranjeni.

### Načrt po dnevih

Načrt je več zapisov `menu`, po eden za vsak datum, z oznako `plan: true`. Dokler traja, zavihek pokaže teden, dan in obroke z risbami, kalorijami in beljakovinami.

- Če se načrt šele začne, do takrat ostane prikazan sedanji jedilnik, pod njim pa je gumb za ogled načrta.
- **Dan** izbereš z dotikom datuma ali s potegom levo in desno.
- **Zamenjaj** v odprtem obroku ponudi druge jedi iz načrta, ki se razlikujejo za največ 100 kcal. Velja samo za ta dan, **Vrni prvotno** zamenjavo prekliče.
- **Spremeni jedilnik > Uredi ta dan** spremeni samo izbrani dan. Obroku s spremenjenimi sestavinami se kalorije ne prikažejo več.
- **Prilepi nov jedilnik** vpraša, ali velja za en dan ali za vse dni od izbranega datuma.
- **Nakup** sešteje živila izbranih dni in jih razdeli po oddelkih.
- Na zavihku **Koledar** so pod mesecem trening in obroki izbranega dne. Dotik obroka odpre Jedilnik na tem dnevu.
- Na zavihku **Domov** sta na vrhu današnji trening in naslednji neoznačeni obrok. Današnji trening je tisti s koledarja, sicer trening, katerega opis se začne z današnjim dnem (na primer »Ponedeljek. …«), sicer naslednji v programu.

### Recepti

Zavihek **Recepti** ima izbor po obroku, gumb **Filter** (vrsta jedi, priljubljene, razvrščanje), iskanje po jedi ali sestavini, kalorije, beljakovine in pripravo po korakih.

- Zavihek **Recepti** se začne z mapami po kategorijah (piščanec, ribe, jajca, sladko, svinjina …); jedi se pokažejo v mapi, pri iskanju ali filtru. Predlog za danes je nad mapami. Jedi iz knjižic so zaseben zapis `recepti-zasebni` v računu: količine so za eno osebo, v javni kodi so samo risbe in hranilne vrednosti živil. Svinjine, kaš in skyra aplikacija ne predlaga sama; če jed izbereš, jo lahko vseeno daš v jedilnik.
- Mapa **Zdrave sladice** se pokaže, če so v računu zasebni recepti (zapis `zdrave-sladice`); v javni kodi so samo mapa in risbe. Pri peki za več oseb so sestavine za cel pekač, kalorije pa na kos ali porcijo; z − in + spremeniš število kosov. V dnevni jedilnik gredo samo sladice za eno osebo.
- **Daj v jedilnik** odpre izbiro dneva in ponudi obroke, pri katerih se recept po prilagoditvi porcije ujema na 50 kcal.
- **Zamenjaj** v odprtem obroku poleg jedi iz načrta pokaže tudi ujemajoče se recepte.
- **Predlog za danes** na vrhu ponudi jed za naslednji nepojedeni obrok današnjega načrta; priljubljene jedi imajo prednost.
- **Za 2** pokaže količine za dve osebi, tudi v odprtem obroku Jedilnika in na seznamu **Nakup**. Z − in + pri **Druga porcija** nastaviš, kolikšna je druga porcija glede na tvojo; nastavitev velja povsod. Na dnu recepta so tri podobne jedi.
- Kalorije so izračunane iz količin in povprečnih vrednosti živil, zato so približne.

Recepti in hranilne vrednosti so v `src/recipes.ts`. Risbe so v `src/recipe-art.ts`, risbe sladic v `src/sweet-art.ts`, dodatne jedi v `src/meal-art.ts`, oblike tortilj, sendvičev, burgerjev, palačink, pic, krožnikov in posod v `src/meal-forms.ts`, opisi risb za jedi iz načrta v `src/dish.tsx`, pravila načrta v `src/menu.ts`.

## Stari treningi iz ure

Odpri **Profil > Športna ura > Stari treningi**. Uvoz deluje na telefonu in računalniku. Pred uvozom vidiš število treningov in obdobje, ponovni uvoz pa ne naredi dvojnikov.

- **Garmin:** na https://www.garmin.com/account/datamanagement/ zahtevaj izvoz podatkov. Povezava pride po e-pošti, navadno v nekaj dneh, lahko pa traja do 30 dni. Prejeto datoteko ZIP izberi v aplikaciji, brez razpakiranja. Uvozijo se treningi, spanec, koraki in utrip.
- **Samsung Health:** ⋮ > **Nastavitve** > **Prenos osebnih podatkov**. V mapi **Prenosi > Samsung Health** izberi datoteko `com.samsung.shealth.exercise.` z datumom na koncu. Uvozijo se treningi.
- **Health Connect (samo Android):** gumb **Poišči stare v Health Connectu** prenese vse starejše treninge, ki so tam že shranjeni.

Obliki izvozov nista uradno dokumentirani in se lahko spremenita. Pretvorba je v `src/import.ts`, preizkusi v `test/import.test.ts`.

## Predlogi, tedenski pregled in AI-trener

- **Odštevanje:** po vsaki seriji se začne počitek, po zadnji seriji pa odštevanje do naslednje vaje. Zadnje tri sekunde zapiska. Med počitkom lahko popraviš kilograme in ponovitve pravkar opravljene serije. Oba počitka nastaviš z **Uredi trening**.
- **Predlog teže** se pokaže pri vaji, ko je vsaj enkrat opravljena z vpisano težo in ponovitvami. Če uspejo vse serije, predlaga več. Po dveh zaporednih neuspehih predlaga približno 10 % manj. Vpišeš lahko tudi drugo težo. Za kardio, vaje na čas, »max« in dropset predloga ni.
- **Tedenski pregled** odpreš na zavihku Domov pod **Ta teden**.
- **Pripravljenost** na zavihku Domov primerja današnji spanec, utrip v mirovanju in HRV s povprečjem zadnjih 28 dni. Potrebuje vsaj 7 dni podatkov. To je groba ocena, ne zdravstveni nasvet.
- **AI-trener** je na dnu zavihka Program. Izberi **Kopiraj moj napredek**, besedilo prilepi v ChatGPT in odgovor vrni z gumbom **Prilepi spremembe programa**. Pred shranjevanjem vidiš vse spremembe.
- **Jedilnik:** obrok označi z gumbom **Pojedeno**. **Nakupovalni seznam** sešteje količine za 1 do 14 dni.
