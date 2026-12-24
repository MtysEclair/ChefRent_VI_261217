# ChefRent VI – Összefoglaló gyakorlóprojekt

Angular 22 és Bootstrap alkalmazás szakácsok kereséséhez, foglalásához és
a mentett foglalások kezeléséhez.

## Telepítés és indítás

A `chef-rent` mappában, ahol a `package.json` található, futtasd:

```cmd
npm install
npx ng serve -o
```

Az `npm install` telepíti a függőségeket. Az `npx ng serve -o`
elindítja a projekt helyi Angular CLI-ját és megnyitja az alkalmazást
a böngészőben. Az alapértelmezett cím `http://localhost:4200/`.

## Oldalak és kipróbálás

- `/chefs` – Szakácskártyák, név- és konyhaszűrés, napidíj szerinti rendezés
  és kedvencek. A **+ Bérel** gomb a szakácsoldalon nyitja meg a foglalási
  űrlapot. A bérlés 1–30 egész napra adható meg. A teljes díj az alapdíj
  és a napidíj × napok összege.
- `/bookings` – A mentett foglalások kereshetők, státusz szerint szűrhetők,
  szerkeszthetők és törölhetők. Az összesítő és a CSV-export az aktuálisan
  szűrt listát használja.
- `/dashboard` – Összes, aktív és lemondott foglalás, valamint várható
  bevétel. A függőben lévő és a megerősített foglalások aktívnak számítanak.

## Backend

A szakácslista az iskolai Firebase-végpontról érkezik. A foglalásokat saját
Firebase Realtime Database tárolja. Saját tesztadatbázis használatához az
`src/app/services/booking.service.ts` fájlban állítsd be annak címét
`/bookings` végződéssel. A hozzáférési szabályoknak engedélyezniük kell
a tesztkéréseket. A kipróbáláshoz használj kitalált adatokat.

## Önellenőrzés

- [ ] A három oldal megnyitható a menüből.
- [ ] A szakácskereső, a konyhaszűrő, a rendezés és a kedvencek együtt működnek.
- [ ] A 0 és 31 napos foglalás nem menthető. Két napra helyes a díj.
- [ ] A mentett foglalás megjelenik a listában.
- [ ] A lemondás oldalfrissítés után is megmarad, és frissül a statisztika.
- [ ] A CSV ugyanazokat a rekordokat tartalmazza, mint a szűrt táblázat.
- [ ] Betöltéskor, sikertelen lekéréskor és üres találatnál megfelelő üzenet látszik.


   //-- THE END --


   //KELLEMES ÜNNEPEKET!

   //by. MtysEclair 