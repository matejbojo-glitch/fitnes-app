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
