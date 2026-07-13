# FunkSim: BW-Support (Gerätetypen + Bundesland-Auswahl)

Stand: 2026-07-13

## Kontext

`radiosim_bw` ist ein Fork von `taker93/radiosim` (FunkSim). Die App simuliert
aktuell genau ein Gerät (Screen-Label hartkodiert "LK24" in
`components/Screen.vue:11`) mit RLP-Gruppendaten (`data/folderData.ts`,
Quelle bks-portal.rlp.de).

Ziel: BW-spezifisch nutzbar machen, ohne die RLP-Fähigkeit zu verlieren.
Ergebnis sind zwei unabhängige Auswahl-Dimensionen:

1. **Gerätetyp** (HRT SC20, Bedienhörer HBC3, MRT SCC3) — rein kosmetisch/
   Shell, Tastenlayout bleibt für alle drei identisch.
2. **Bundesland/Region** (BW, RLP) — bestimmt die Gruppen-/Kanalmatrix.

Beide sind orthogonal: jedes Gerät kann mit jeder Region kombiniert werden
(entspricht der Realität — das Endgerät ist landesunabhängige TETRA-Hardware).

## Recherche-Ergebnis: RLP- vs. BW-Rufgruppenkonzept

Quellen: "Rufgruppenkonzept für Feuerwehr, Rettungsdienst und
Katastrophenschutz" (Baden-Württemberg, Stand Oktober 2025, lfs-bw.de) und
"BOS-Funkrufnamenverzeichnis" (Rheinland-Pfalz, Stand Juni 2026,
bks-portal.rlp.de).

Die Konzepte sind **nicht kompatibel** — unterschiedliche Nummernschemata und
Benennungslogik, keine 1:1-Übertragbarkeit:

- RLP: flache Struktur, Namensschema `RP <Kreiskürzel> [K1/K2 Fü | F1-F3]`
  (Beispiel im bestehenden `folderData.ts`: "RP EMS" 2480, "RP EMS K1 Fü" 2481,
  "RP DIEZ F1" 2505).
- BW: tief gegliedert, pro Landkreis eigener Nummernblock. Namensschema
  `FW <Kfz-Kennzeichen> BG/LtG/FG/AG0X/LG<Ort>` (Feuerwehr), analog für RD
  (Rettungsdienst), HO (Hilfsorganisationen), BS (Bevölkerungsschutz), BOS
  (organisationsübergreifend). Offizielle Endgeräte-Ordnerstruktur ist im
  Konzept-Dokument (Kap. 14) exakt vorgegeben: Favoriten / DMO-Ordner (TBZ,
  Bund, Objektfunk, Marsch, KatS, FW, RD, Polizei) / TMO-Ordner "Kreise" /
  TMO "BW Land" / Fluggruppen / Anrainer / Pool TBZ / Objektfunk TMOa /
  Service.

Für die BW-Daten wird deshalb der offiziellen BW-Ordnerstruktur gefolgt, nicht
dem schlankeren RLP-Muster. Die RLP-Daten bleiben unverändert als eigener
Region-Datensatz erhalten (siehe unten), werden aber nicht als Vorlage für BW
verwendet.

## Baustein 1: Gerätetypen

**Ansatz:** Device-Profile-Datei nach demselben Muster wie `folderData.ts`,
generisches `RadioDevice.vue` liest das aktive Profil. Kein Keypad-Fork nötig
— alle drei Geräte teilen laut Vorgabe dasselbe Tastenlayout.

`data/deviceProfiles.ts`:

```ts
export interface DeviceProfile {
  id: string;
  label: string;      // ersetzt das hartkodierte "LK24" in Screen.vue
  hasAntenna: boolean; // Handheld ja, Fahrzeugeinbau/Bedienhörer nein
}

export const deviceProfiles: DeviceProfile[] = [
  { id: 'hrt-sc20', label: 'HRT SC20', hasAntenna: true },
  { id: 'hbc3', label: 'Bedienhörer HBC3', hasAntenna: false },
  { id: 'scc3', label: 'MRT SCC3', hasAntenna: false },
];
```

- `useDeviceStore` bekommt neues State-Feld `deviceModel: string` (Default
  `'hrt-sc20'`), Getter `activeDeviceProfile` schlägt in `deviceProfiles`
  nach.
- `RadioDevice.vue`: Antenne (`components/RadioDevice.vue:8`) nur rendern,
  wenn `activeDeviceProfile.hasAntenna`.
- `Screen.vue:11`: `{{ device.activeDeviceProfile.label }}` statt
  hartkodiertem `"LK24"`.
- `ConfigurationSettings.vue`: neues Auswahlfeld (Select) für `deviceModel`,
  analog zum bestehenden ManDown-Checkbox-Muster.

## Baustein 2: Region-Daten (BW + RLP wählbar)

**Struktur:**

```
data/regions/
  bw.ts     → export const bwFolderData: Root
  rlp.ts    → bestehender Inhalt von data/folderData.ts, unverändert verschoben
  index.ts  → Registry: [{ id: 'bw', label: 'Baden-Württemberg', data: bwFolderData },
                          { id: 'rlp', label: 'Rheinland-Pfalz', data: rlpFolderData }]
```

`data/folderData.ts` entfällt (Inhalt zieht nach `data/regions/rlp.ts` um).

**Store:** `useAppSettingsStore` bekommt `region: string` (Default `'bw'`).
Auswahl-Dropdown in `ConfigurationSettings.vue`, gleiche Stelle wie
Gerätetyp-Auswahl.

**Refactor `useNavigationStore.ts`:** Der statische Import
`import {folderData} from '@/data/folderData'` entfällt. Neuer Getter:

```ts
getters: {
  regionData(): Root {
    const settings = useAppSettingsStore();
    return regions.find(r => r.id === settings.region)?.data ?? bwFolderData;
  }
}
```

Alle 8 bisherigen Direktzugriffe auf `folderData` (Zeilen 30, 44, 79, 207,
214, 256, 317 in `useNavigationStore.ts`) werden mechanisch durch
`this.regionData` ersetzt — reine Umbenennung, keine Logikänderung.

**`pages/groups.vue`** (Tree-Editor/Export/Import, 5 Stellen): liest/schreibt
künftig `this.regionData`/`useNavigationStore().regionData` statt des festen
Imports. Export/Import bezieht sich damit auf die aktuell gewählte Region.

### BW-Datensatz: Landkreis Böblingen (Startdatensatz)

Quelle: "Digitalfunkatlas Baden-Württemberg", Stand Dezember 2023, Seiten
30–32 (Ministerium des Inneren, für Digitalisierung und Kommunen). Kompletter
Datensatz für den Landkreis Böblingen (Kfz-Kennzeichen BB):

```
Folder "Landkreis Böblingen (BB)"
├── Folder "Feuerwehr"
│   groups: FW BB BG 1400 (TMO), FW BB LtG 1401 (TMO), FW BB FG 1402 (TMO)
│   ├── Folder "Abschnittsgruppen"
│   │   groups: FW BB AG 01 1411, AG 02 1412, AG 03 1413, AG 04 1414, AG 05 1415 (alle TMO)
│   ├── Folder "Objektfunk"
│   │   groups: FW BB OV 01 1421, OV 02 1422, OV 03 1423 (alle TMO)
│   ├── Folder "Lokalgruppen"
│   │   groups (TMO, LG je Gemeinde):
│   │     Aidlingen 1460, Altdorf 1461, Böblingen 1462, Bondorf 1463,
│   │     Deckenpfronn 1464, Ehningen 1465, Gärtringen 1466, Gäufelden 1467,
│   │     Grafenau 1468, Herrenberg 1469, Hildrizhausen 1470, Holzgerlingen 1471,
│   │     Jettingen 1472, Leonberg 1473, Magstadt 1474, Mötzingen 1475,
│   │     Nufringen 1476, Renningen 1478, Rutesheim 1479, Schönaich 1480,
│   │     Sindelfingen 1482, Steinenbronn 1483, Waldenbuch 1484,
│   │     Weil der Stadt 1485, Weissach 1486, Weil im Schönbuch 1488
│   └── Folder "Werkfeuerwehren"
│       groups (TMO): WF Bosch (LG REB) 1477, WF Daimler AG (LG SID) 7154,
│                      WF Dr.Ing.h.c.F. Porsche AG (LG WEP) 7157
├── Folder "Rettungsdienst"
│   groups: RD BB 01 BG1 1431, RD BB 02 BG2 1432, RD BB 03 FG 1433 (alle TMO)
│   ├── Folder "Sonderlagen"
│   │   groups: RD BB 04 RS1 1434, RS2 1435, RS3 1436, RS4 1437, RS5 1438 (TMO)
│   └── Folder "Hilfsorganisationen"
│       groups (TMO): SB1 (DRK) 1441, SB2 (ASB) 1442, SB3 (JUH) 1443,
│                      SB4 (MHD) 1444, SB5 (DRK) 1445, SB6 (Bergwacht) 1446,
│                      WAS (DLRG) 1447, VET (Rettungshunde) 1448
├── Folder "Bevölkerungsschutz"
│   groups: BS BB BG 1450, BS BB FG 1451, BS BB zbV 1452 (alle TMO)
└── Folder "BOS-übergreifend"
    groups: BOS BB 01 3671, BOS BB 02 3672, BOS BB 03 3673 (alle TMO)

Folder "DMO BW"
└── Folder "DMO FW Böblingen"
    groups (DMO, Einsatzstellenfunk je Gemeinde — Mehrfachbelegung möglich,
            gleiche Nummer für mehrere Gemeinden ist korrekt):
      Aidlingen 308_F* 308, Altdorf 316_F 316, Böblingen 307_F* 307,
      Bondorf 311_F* 311, Deckenpfronn 313_F* 313, Ehningen 309_F* 309,
      Gärtringen 314_F* 314, Gäufelden 309_F* 309, Grafenau 313_F 313,
      Herrenberg 307_F* 307, Hildrizhausen 315_F* 315, Holzgerlingen 310_F* 310,
      Jettingen 308_F* 308, Leonberg 307_F* 307, Magstadt 312_F* 312,
      Mötzingen 310_F* 310, Nufringen 312_F* 312, Renningen 311_F* 311,
      Rutesheim 309_F* 309, Schönaich 311_F* 311, Sindelfingen 314_F* 314,
      Steinenbronn 312_F* 312, Waldenbuch 308_F* 308, Weil der Stadt 310_F* 310,
      Weissach 308_F 308, Weil im Schönbuch 307_F* 307,
      WF Bosch 318_F 318, WF Daimler AG 317_F 317, WF Porsche AG 317_F 317
```

`Mode` je Gruppe: `TMO` für alle Gruppen im Folder "Landkreis Böblingen
(BB)" und seinen Unterordnern, `DMO` für alle Gruppen unter "DMO BW".

## Out of Scope (bewusst nicht Teil dieser Iteration)

- Weitere Landkreise/Regierungsbezirke außer Böblingen (Registry-Struktur
  trägt das, Daten folgen bei Bedarf in eigenem Schritt).
- Weitere Bundesländer außer BW/RLP (Registry ist offen erweiterbar, aber
  keine dritten Datensätze werden jetzt angelegt).
- Unterschiede im Tastenlayout zwischen den drei Gerätetypen (laut Vorgabe
  identisch).
- Persistenz der Region-/Geräteauswahl über Browsersitzungen hinweg (nicht
  Teil dieser Änderung, bestehendes Verhalten bleibt).

## Testing

- `regionData`-Getter und `activeDeviceProfile`-Getter sind reine
  Lookup-Funktionen mit Fallback — je ein kleiner Vitest-Test pro Getter
  (bekannte Region/Device-ID → erwartete Daten; unbekannte ID → Fallback)
  reicht aus.
- Bestehende Navigation-Logik (`findGroupByNumber`, `getFolderByPath` etc.)
  ändert sich nicht inhaltlich, nur die Datenquelle — keine neuen Tests dafür
  nötig, sofern vorhandenes Verhalten unverändert bleibt.
