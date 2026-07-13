# BW Device Profiles + Region-Selectable Group Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let FunkSim simulate three BW device shells (HRT SC20, Bedienhörer HBC3, MRT SCC3) and switch its group/channel data between Baden-Württemberg (Landkreis Böblingen) and the existing Rheinland-Pfalz sample, as two independent selections.

**Architecture:** Two new lookup tables (`data/deviceProfiles.ts`, `data/regions/*`) replace hardcoded values. `useDeviceStore` gains a `deviceModel` field + `activeDeviceProfile` getter; `useAppSettingsStore` gains a `region` field; `useNavigationStore` gains a `regionData` getter that replaces its static `folderData` import. UI components read from these getters instead of hardcoded strings/imports.

**Tech Stack:** Nuxt 3, Vue 3, Pinia, TypeScript, Vitest (new) + `@nuxt/test-utils` (new) for the two logic-bearing getters.

**Reference spec:** `docs/superpowers/specs/2026-07-13-bw-funksim-design.md`

---

### Task 1: Test tooling (Vitest + @nuxt/test-utils)

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`

- [ ] **Step 1: Add devDependencies and test script**

Modify `package.json` to:

```json
{
  "name": "nuxt-app",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "nuxt build",
    "dev": "nuxt dev",
    "generate": "nuxt generate",
    "preview": "nuxt preview",
    "postinstall": "nuxt prepare",
    "test": "vitest run"
  },
  "dependencies": {
    "@nuxt/fonts": "^0.10.3",
    "@nuxt/icon": "^1.13.0",
    "@nuxtjs/tailwindcss": "^6.14.0",
    "@pinia/nuxt": "^0.7.0",
    "dayjs": "^1.11.13",
    "nuxt": "^3.17.3",
    "vue": "latest",
    "vue-router": "latest"
  },
  "devDependencies": {
    "@nuxt/test-utils": "^3.17.0",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create Vitest config**

Create `vitest.config.ts`:

```ts
import {defineVitestConfig} from '@nuxt/test-utils/config';

export default defineVitestConfig({
    test: {
        environment: 'nuxt',
    },
});
```

- [ ] **Step 3: Install and verify the harness runs**

Run: `pnpm install`
Run: `pnpm test`
Expected: Vitest starts, reports "No test files found" (or similar) — no crash, no missing-module errors. This confirms the harness itself works before any real tests are written.

- [ ] **Step 4: Commit**

```bash
git add package.json pnpm-lock.yaml vitest.config.ts
git commit -m "test: add vitest + @nuxt/test-utils harness"
```

---

### Task 2: Device profiles + `activeDeviceProfile` getter

**Files:**
- Create: `data/deviceProfiles.ts`
- Modify: `stores/useDeviceStore.ts`
- Test: `stores/useDeviceStore.test.ts`

- [ ] **Step 1: Write the failing test**

Create `stores/useDeviceStore.test.ts`:

```ts
import {describe, it, expect, afterEach} from 'vitest';
import {useDeviceStore} from './useDeviceStore';

describe('useDeviceStore.activeDeviceProfile', () => {
    afterEach(() => {
        useDeviceStore().deviceModel = 'hrt-sc20';
    });

    it('returns the HRT SC20 profile by default', () => {
        const store = useDeviceStore();
        expect(store.activeDeviceProfile.id).toBe('hrt-sc20');
        expect(store.activeDeviceProfile.hasAntenna).toBe(true);
    });

    it('returns the selected profile after changing deviceModel', () => {
        const store = useDeviceStore();
        store.deviceModel = 'scc3';
        expect(store.activeDeviceProfile.label).toBe('MRT SCC3');
        expect(store.activeDeviceProfile.hasAntenna).toBe(false);
    });

    it('falls back to hrt-sc20 for an unknown deviceModel', () => {
        const store = useDeviceStore();
        store.deviceModel = 'does-not-exist';
        expect(store.activeDeviceProfile.id).toBe('hrt-sc20');
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test stores/useDeviceStore.test.ts`
Expected: FAIL — `store.activeDeviceProfile` is `undefined` (getter doesn't exist yet) or `store.deviceModel` assignment errors.

- [ ] **Step 3: Create the device profile data**

Create `data/deviceProfiles.ts`:

```ts
// /data/deviceProfiles.ts
export interface DeviceProfile {
    id: string;
    label: string;
    hasAntenna: boolean;
}

export const deviceProfiles: DeviceProfile[] = [
    {id: 'hrt-sc20', label: 'HRT SC20', hasAntenna: true},
    {id: 'hbc3', label: 'Bedienhörer HBC3', hasAntenna: false},
    {id: 'scc3', label: 'MRT SCC3', hasAntenna: false},
];
```

- [ ] **Step 4: Wire the store**

Modify `stores/useDeviceStore.ts` to the following full content:

```ts
// /stores/useDeviceStore.ts

import dayjs from 'dayjs';
import type {Contexts, Folder, Group} from "~/types/interfaces";
import {Mode} from "~/types/interfaces";
import {useSound} from "~/composables/useSound";
import {deviceProfiles, type DeviceProfile} from "~/data/deviceProfiles";

export const useDeviceStore = defineStore('device', {
    state: () => ({
        isPoweredOff: true,
        isBooting: false,
        led1Color: '',
        led2Color: '',
        status: 'DMO Modus',
        time: dayjs().format('HH:mm'),
        date: dayjs().format('DD.MM.YYYY'),
        dateTimeInterval: null as NodeJS.Timeout | null,
        group: null as Group | null,
        folder: null as Folder | null,
        isModalOpen: false,  // Neuer Zustand für das Modal
        activeModal: '',
        currentAction: '', // Neue Eigenschaft für die aktuelle Aktion
        locked: false,
        contexts: {
            left: 'Schrift',
            middle: 'Gruppe',
            right: 'Hilfe',
        } as Contexts,
        showCheckmark: false,
        showFail: false,
        hasSDS: false,
        hasManDownFeature: false,
        manDownActive: false,
        manDownWarning: false,
        deviceModel: 'hrt-sc20' as string,
    }),
    actions: {
        updateDateTime() {
            this.time = dayjs().format('HH:mm');
            this.date = dayjs().format('DD.MM.YYYY');
        },
        closeCurrentModal() {
            console.log('closeCurrentModal');
            this.isModalOpen = false;
            this.activeModal = '';
        },
        toggleModal(modalName: string) {
            console.log('toggleModal');
            this.isModalOpen = !this.isModalOpen; // Aktion zum Umschalten des Modals
            this.activeModal = this.isModalOpen ? modalName : '';
        },
        setCurrentAction(action: string) {
            this.currentAction = action;  // Aktion setzen, die die Navigation ausführen soll
        },
        setStatus(status: string) {
            this.status = status;
        },
        setContexts(menu: Contexts) {
            this.contexts = menu;
        },
        resetContextmenu() {
            this.contexts = {
                left: 'Schrift',
                middle: 'Gruppe',
                right: this.hasManDownFeature ? 'Tot E/A' : 'Hilfe',
            };
        },
        toggleLock() {
            this.locked = !this.locked;
        },
        confirmGroupChange(selectedGroup: Group | null, selectedFolder: Folder | null) {
            const {playSound} = useSound();

            if (!selectedGroup || !selectedGroup.name) {
                console.warn('No group was selected');

                this.showFail = true;
                playSound('/sounds/fail.wav');
                setTimeout(() => {
                    this.showFail = false;
                }, 2000);

                return;
            }

            if (
                this.group === null ||
                (this.group?.mode === Mode.DMO && selectedGroup.mode === Mode.TMO) ||
                (this.group?.mode === Mode.TMO && selectedGroup.mode === Mode.DMO)
            ) {
                this.showCheckmark = true;
                playSound('/sounds/mode_change.wav');
                setTimeout(() => {
                    this.showCheckmark = false;
                    playSound('/sounds/mode_change.wav');
                }, 2000);
            }

            this.group = selectedGroup;
            this.folder = selectedFolder;

            if (selectedGroup.mode === Mode.TMO) {
                this.setStatus('__Status 2__');
            } else {
                this.setStatus('DMO Modus');
            }
        },
        powerOn() {
            this.isPoweredOff = false;
            this.isBooting = true;
            this.dateTimeInterval = setInterval(() => {
                this.updateDateTime();
            }, 60000); // Alle 60 Sekunden aktualisieren
        },
        powerOff() {
            this.isPoweredOff = true;
        },
        setManDownFeature(config: boolean) {
            this.hasManDownFeature = config;
            this.resetContextmenu();
        },
        toggleManDown() {
            this.manDownActive = !this.manDownActive;
        },
        toggleManDownWarning() {
            this.manDownWarning = !this.manDownWarning;
            this.toggleModal('ManDownWarningModal');
        }
    },
    getters: {
        isGroupSelected(): boolean {
            return this.group !== null && this.folder !== null;
        },
        getContexts(): Contexts {
            return this.contexts;
        },
        activeDeviceProfile(): DeviceProfile {
            return deviceProfiles.find(p => p.id === this.deviceModel) ?? deviceProfiles[0];
        }
    }
});
```

- [ ] **Step 5: Run test to verify it passes**

Run: `pnpm test stores/useDeviceStore.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 6: Commit**

```bash
git add data/deviceProfiles.ts stores/useDeviceStore.ts stores/useDeviceStore.test.ts
git commit -m "feat: add device profiles (HRT SC20, HBC3, SCC3) and activeDeviceProfile getter"
```

---

### Task 3: Wire device profile into the device shell

**Files:**
- Modify: `components/Screen.vue:11`
- Modify: `components/RadioDevice.vue`

- [ ] **Step 1: Replace the hardcoded screen label**

Modify `components/Screen.vue` line 11 from:

```html
    <div class="font-bold text-center mb-1">LK24</div>
```

to:

```html
    <div class="font-bold text-center mb-1">{{ store.activeDeviceProfile.label }}</div>
```

(`store` is already `useDeviceStore()` in this file's `<script setup>` — no import change needed.)

- [ ] **Step 2: Render the antenna only for devices that have one**

Modify `components/RadioDevice.vue` script block from:

```html
<script setup lang="ts">
import LEDs from './LEDs.vue';
import Screen from './Screen.vue';
import ContextButtons from './ContextButtons.vue';
import NavigationButtons from './NavigationButtons.vue';
import Keypad from './Keypad.vue';
import NavigationKnob from "~/components/NavigationKnob.vue";
</script>
```

to:

```html
<script setup lang="ts">
import LEDs from './LEDs.vue';
import Screen from './Screen.vue';
import ContextButtons from './ContextButtons.vue';
import NavigationButtons from './NavigationButtons.vue';
import Keypad from './Keypad.vue';
import NavigationKnob from "~/components/NavigationKnob.vue";
import {useDeviceStore} from '~/stores/useDeviceStore';

const device = useDeviceStore();
</script>
```

Modify the antenna `<div>` (currently `<div class="absolute right-4 bottom-0 h-14 lg:h-60 w-10 bg-gray-800 rounded-t-2xl"></div>`) to:

```html
      <div v-if="device.activeDeviceProfile.hasAntenna" class="absolute right-4 bottom-0 h-14 lg:h-60 w-10 bg-gray-800 rounded-t-2xl"></div>
```

- [ ] **Step 3: Manual verification**

Run: `pnpm dev`, open the app in a browser. Screen should show "HRT SC20" instead of "LK24" and the antenna should still render (default device has `hasAntenna: true`). No regression expected since `deviceModel` defaults to `'hrt-sc20'`.

- [ ] **Step 4: Commit**

```bash
git add components/Screen.vue components/RadioDevice.vue
git commit -m "feat: drive screen label and antenna from active device profile"
```

---

### Task 4: Move RLP data into the regions folder

**Files:**
- Create: `data/regions/rlp.ts`
- Delete: `data/folderData.ts`
- Modify: `stores/useNavigationStore.ts:3` (temporary import path only)
- Modify: `pages/groups.vue:2` (temporary import path only)

- [ ] **Step 1: Create the moved RLP data file**

Create `data/regions/rlp.ts`:

```ts
// /data/regions/rlp.ts
import {Mode, type Root} from "~/types/interfaces";

/**
 * TMO & DMO Gruppenmatrix - Abgerufen von https://bks-portal.rlp.de/organisation/autorisierte-stelle am 13.11.2024
 */
export const rlpFolderData: Root = {
    description: "Standardkonfiguration für FunkSim",
    folders: [
        {
            id: 16,
            name: "Fw/Kats",
            subFolders: [
                {
                    id: 160,
                    name: "RLP",
                },
                {
                    id: 161,
                    name: "LK AK",
                },
                {
                    id: 169,
                    name: "LK EMS",
                    groups: [
                        {name: "RP EMS", number: 2480, mode: Mode.TMO},
                        {name: "RP EMS K1 Fü", number: 2481, mode: Mode.TMO},
                    ],
                    subFolders: [
                        {
                            id: 1690,
                            name: "VG Bad Ems",
                        },
                        {
                            id: 1691,
                            name: "VG Diez",
                            groups: [
                                {name: "RP DIEZ F1", number: 2505, mode: Mode.TMO},
                                {name: "RP DIEZ F2", number: 2506, mode: Mode.TMO},
                                {name: "RP DIEZ F3", number: 2507, mode: Mode.TMO},
                            ]
                        }
                    ]
                },
                {
                    id: 184,
                    name: "LK TR",
                }
            ]
        },
        {
            id: 10,
            name: "RettD",
        },
        {
            id: 25,
            name: "DMO RP",
            subFolders: [
                {
                    id: 250,
                    name: "DMO FW",
                    groups: [
                        {name: "310_F*", number: 310, mode: Mode.DMO},
                        {name: "311_F*", number: 311, mode: Mode.DMO}
                    ],
                },
            ],
        }
    ]
};
```

- [ ] **Step 2: Delete the old file**

Run: `git rm data/folderData.ts`

- [ ] **Step 3: Point existing consumers at the new path (temporary alias, no other changes)**

Modify `stores/useNavigationStore.ts` line 3 from:

```ts
import {folderData} from '@/data/folderData';
```

to:

```ts
import {rlpFolderData as folderData} from '@/data/regions/rlp';
```

Modify `pages/groups.vue` line 2 from:

```ts
import {folderData} from "~/data/folderData";
```

to:

```ts
import {rlpFolderData as folderData} from "~/data/regions/rlp";
```

- [ ] **Step 4: Verify nothing else references the old path**

Run: `grep -rn "data/folderData" --include="*.vue" --include="*.ts" . | grep -v node_modules`
Expected: no output.

- [ ] **Step 5: Manual verification**

Run: `pnpm dev`, open `/groups`. Tree view should render the RLP folder structure exactly as before (this task only moves the file, behavior is unchanged).

- [ ] **Step 6: Commit**

```bash
git add data/regions/rlp.ts stores/useNavigationStore.ts pages/groups.vue
git commit -m "refactor: move RLP sample data to data/regions/rlp.ts"
```

---

### Task 5: BW region data (Landkreis Böblingen)

**Files:**
- Create: `data/regions/bw.ts`

- [ ] **Step 1: Create the BW data file**

Create `data/regions/bw.ts`:

```ts
// /data/regions/bw.ts
import {Mode, type Root} from "~/types/interfaces";

/**
 * TMO & DMO Gruppenmatrix Landkreis Böblingen (BB) - Baden-Württemberg
 * Quelle: Digitalfunkatlas Baden-Württemberg, Stand Dezember 2023, S. 30-32
 * (Ministerium des Inneren, für Digitalisierung und Kommunen)
 */
export const bwFolderData: Root = {
    description: "Standardkonfiguration für FunkSim - Baden-Württemberg (Landkreis Böblingen)",
    folders: [
        {
            id: 1,
            name: "Landkreis Böblingen (BB)",
            subFolders: [
                {
                    id: 10,
                    name: "Feuerwehr",
                    groups: [
                        {name: "FW BB BG", number: 1400, mode: Mode.TMO},
                        {name: "FW BB LtG", number: 1401, mode: Mode.TMO},
                        {name: "FW BB FG", number: 1402, mode: Mode.TMO},
                    ],
                    subFolders: [
                        {
                            id: 100,
                            name: "Abschnittsgruppen",
                            groups: [
                                {name: "FW BB AG 01", number: 1411, mode: Mode.TMO},
                                {name: "FW BB AG 02", number: 1412, mode: Mode.TMO},
                                {name: "FW BB AG 03", number: 1413, mode: Mode.TMO},
                                {name: "FW BB AG 04", number: 1414, mode: Mode.TMO},
                                {name: "FW BB AG 05", number: 1415, mode: Mode.TMO},
                            ],
                        },
                        {
                            id: 101,
                            name: "Objektfunk",
                            groups: [
                                {name: "FW BB OV 01", number: 1421, mode: Mode.TMO},
                                {name: "FW BB OV 02", number: 1422, mode: Mode.TMO},
                                {name: "FW BB OV 03", number: 1423, mode: Mode.TMO},
                            ],
                        },
                        {
                            id: 102,
                            name: "Lokalgruppen",
                            groups: [
                                {name: "FW BB LG AID (Aidlingen)", number: 1460, mode: Mode.TMO},
                                {name: "FW BB LG ALT (Altdorf)", number: 1461, mode: Mode.TMO},
                                {name: "FW BB LG BÖB (Böblingen)", number: 1462, mode: Mode.TMO},
                                {name: "FW BB LG BON (Bondorf)", number: 1463, mode: Mode.TMO},
                                {name: "FW BB LG DEC (Deckenpfronn)", number: 1464, mode: Mode.TMO},
                                {name: "FW BB LG EHN (Ehningen)", number: 1465, mode: Mode.TMO},
                                {name: "FW BB LG GÄR (Gärtringen)", number: 1466, mode: Mode.TMO},
                                {name: "FW BB LG GÄU (Gäufelden)", number: 1467, mode: Mode.TMO},
                                {name: "FW BB LG GRA (Grafenau)", number: 1468, mode: Mode.TMO},
                                {name: "FW BB LG HER (Herrenberg)", number: 1469, mode: Mode.TMO},
                                {name: "FW BB LG HIL (Hildrizhausen)", number: 1470, mode: Mode.TMO},
                                {name: "FW BB LG HOL (Holzgerlingen)", number: 1471, mode: Mode.TMO},
                                {name: "FW BB LG JET (Jettingen)", number: 1472, mode: Mode.TMO},
                                {name: "FW BB LG LEO (Leonberg)", number: 1473, mode: Mode.TMO},
                                {name: "FW BB LG MAG (Magstadt)", number: 1474, mode: Mode.TMO},
                                {name: "FW BB LG MÖT (Mötzingen)", number: 1475, mode: Mode.TMO},
                                {name: "FW BB LG NUF (Nufringen)", number: 1476, mode: Mode.TMO},
                                {name: "FW BB LG REN (Renningen)", number: 1478, mode: Mode.TMO},
                                {name: "FW BB LG RUT (Rutesheim)", number: 1479, mode: Mode.TMO},
                                {name: "FW BB LG SCH (Schönaich)", number: 1480, mode: Mode.TMO},
                                {name: "FW BB LG SIN (Sindelfingen)", number: 1482, mode: Mode.TMO},
                                {name: "FW BB LG STE (Steinenbronn)", number: 1483, mode: Mode.TMO},
                                {name: "FW BB LG WAL (Waldenbuch)", number: 1484, mode: Mode.TMO},
                                {name: "FW BB LG WDS (Weil der Stadt)", number: 1485, mode: Mode.TMO},
                                {name: "FW BB LG WEI (Weissach)", number: 1486, mode: Mode.TMO},
                                {name: "FW BB LG WIS (Weil im Schönbuch)", number: 1488, mode: Mode.TMO},
                            ],
                        },
                        {
                            id: 103,
                            name: "Werkfeuerwehren",
                            groups: [
                                {name: "WF Bosch (FW BB LG REB)", number: 1477, mode: Mode.TMO},
                                {name: "WF Daimler AG (FW BB LG SID)", number: 7154, mode: Mode.TMO},
                                {name: "WF Dr.Ing.h.c.F. Porsche AG (FW BB LG WEP)", number: 7157, mode: Mode.TMO},
                            ],
                        },
                    ],
                },
                {
                    id: 11,
                    name: "Rettungsdienst",
                    groups: [
                        {name: "RD BB 01 BG1", number: 1431, mode: Mode.TMO},
                        {name: "RD BB 02 BG2", number: 1432, mode: Mode.TMO},
                        {name: "RD BB 03 FG", number: 1433, mode: Mode.TMO},
                    ],
                    subFolders: [
                        {
                            id: 110,
                            name: "Sonderlagen",
                            groups: [
                                {name: "RD BB 04 RS1", number: 1434, mode: Mode.TMO},
                                {name: "RD BB 05 RS2", number: 1435, mode: Mode.TMO},
                                {name: "RD BB 06 RS3", number: 1436, mode: Mode.TMO},
                                {name: "RD BB 07 RS4", number: 1437, mode: Mode.TMO},
                                {name: "RD BB 08 RS5", number: 1438, mode: Mode.TMO},
                            ],
                        },
                        {
                            id: 111,
                            name: "Hilfsorganisationen",
                            groups: [
                                {name: "HO BB 01 SB1 (DRK)", number: 1441, mode: Mode.TMO},
                                {name: "HO BB 02 SB2 (ASB)", number: 1442, mode: Mode.TMO},
                                {name: "HO BB 03 SB3 (JUH)", number: 1443, mode: Mode.TMO},
                                {name: "HO BB 04 SB4 (MHD)", number: 1444, mode: Mode.TMO},
                                {name: "HO BB 05 SB5 (DRK)", number: 1445, mode: Mode.TMO},
                                {name: "HO BB 06 SB6 (Bergwacht)", number: 1446, mode: Mode.TMO},
                                {name: "HO BB 07 WAS (DLRG)", number: 1447, mode: Mode.TMO},
                                {name: "HO BB 08 VET (Rettungshunde)", number: 1448, mode: Mode.TMO},
                            ],
                        },
                    ],
                },
                {
                    id: 12,
                    name: "Bevölkerungsschutz",
                    groups: [
                        {name: "BS BB BG", number: 1450, mode: Mode.TMO},
                        {name: "BS BB FG", number: 1451, mode: Mode.TMO},
                        {name: "BS BB zbV", number: 1452, mode: Mode.TMO},
                    ],
                },
                {
                    id: 13,
                    name: "BOS-übergreifend",
                    groups: [
                        {name: "BOS BB 01", number: 3671, mode: Mode.TMO},
                        {name: "BOS BB 02", number: 3672, mode: Mode.TMO},
                        {name: "BOS BB 03", number: 3673, mode: Mode.TMO},
                    ],
                },
            ],
        },
        {
            id: 2,
            name: "DMO BW",
            subFolders: [
                {
                    id: 20,
                    name: "DMO FW Böblingen",
                    groups: [
                        {name: "308_F* (Aidlingen)", number: 308, mode: Mode.DMO},
                        {name: "316_F (Altdorf)", number: 316, mode: Mode.DMO},
                        {name: "307_F* (Böblingen)", number: 307, mode: Mode.DMO},
                        {name: "311_F* (Bondorf)", number: 311, mode: Mode.DMO},
                        {name: "313_F* (Deckenpfronn)", number: 313, mode: Mode.DMO},
                        {name: "309_F* (Ehningen)", number: 309, mode: Mode.DMO},
                        {name: "314_F* (Gärtringen)", number: 314, mode: Mode.DMO},
                        {name: "309_F* (Gäufelden)", number: 309, mode: Mode.DMO},
                        {name: "313_F (Grafenau)", number: 313, mode: Mode.DMO},
                        {name: "307_F* (Herrenberg)", number: 307, mode: Mode.DMO},
                        {name: "315_F* (Hildrizhausen)", number: 315, mode: Mode.DMO},
                        {name: "310_F* (Holzgerlingen)", number: 310, mode: Mode.DMO},
                        {name: "308_F* (Jettingen)", number: 308, mode: Mode.DMO},
                        {name: "307_F* (Leonberg)", number: 307, mode: Mode.DMO},
                        {name: "312_F* (Magstadt)", number: 312, mode: Mode.DMO},
                        {name: "310_F* (Mötzingen)", number: 310, mode: Mode.DMO},
                        {name: "312_F* (Nufringen)", number: 312, mode: Mode.DMO},
                        {name: "311_F* (Renningen)", number: 311, mode: Mode.DMO},
                        {name: "309_F* (Rutesheim)", number: 309, mode: Mode.DMO},
                        {name: "311_F* (Schönaich)", number: 311, mode: Mode.DMO},
                        {name: "314_F* (Sindelfingen)", number: 314, mode: Mode.DMO},
                        {name: "312_F* (Steinenbronn)", number: 312, mode: Mode.DMO},
                        {name: "308_F* (Waldenbuch)", number: 308, mode: Mode.DMO},
                        {name: "310_F* (Weil der Stadt)", number: 310, mode: Mode.DMO},
                        {name: "308_F (Weissach)", number: 308, mode: Mode.DMO},
                        {name: "307_F* (Weil im Schönbuch)", number: 307, mode: Mode.DMO},
                        {name: "318_F (WF Bosch)", number: 318, mode: Mode.DMO},
                        {name: "317_F (WF Daimler AG)", number: 317, mode: Mode.DMO},
                        {name: "317_F (WF Porsche AG)", number: 317, mode: Mode.DMO},
                    ],
                },
            ],
        },
    ],
};
```

**Known limitation (not fixed by this plan):** Several BW DMO channels are legitimately shared by multiple Gemeinden (e.g. `307` appears for Böblingen, Herrenberg, Leonberg and Weil im Schönbuch). `useNavigationStore.findGroupByNumber` (existing code, unchanged by this plan) returns the *first* matching entry for a typed-in number, so keypad number entry can only reach the first Gemeinde for a shared channel — the others remain reachable via folder navigation only. This is a pre-existing property of `findGroupByNumber`, not introduced by this task; flag to the user if it becomes a problem in practice.

- [ ] **Step 2: Commit**

```bash
git add data/regions/bw.ts
git commit -m "feat: add BW group data for Landkreis Böblingen"
```

---

### Task 6: Region registry

**Files:**
- Create: `data/regions/index.ts`

- [ ] **Step 1: Create the registry**

Create `data/regions/index.ts`:

```ts
// /data/regions/index.ts
import type {Root} from '~/types/interfaces';
import {bwFolderData} from './bw';
import {rlpFolderData} from './rlp';

export interface Region {
    id: string;
    label: string;
    data: Root;
}

export const regions: Region[] = [
    {id: 'bw', label: 'Baden-Württemberg', data: bwFolderData},
    {id: 'rlp', label: 'Rheinland-Pfalz', data: rlpFolderData},
];
```

- [ ] **Step 2: Commit**

```bash
git add data/regions/index.ts
git commit -m "feat: add region registry (BW, RLP)"
```

---

### Task 7: `region` setting + `regionData` getter (replaces static folderData import)

**Files:**
- Modify: `stores/useAppSettingsStore.ts`
- Modify: `stores/useNavigationStore.ts`
- Test: `stores/useNavigationStore.test.ts`

- [ ] **Step 1: Write the failing test**

Create `stores/useNavigationStore.test.ts`:

```ts
import {describe, it, expect, afterEach} from 'vitest';
import {useNavigationStore} from './useNavigationStore';
import {useAppSettingsStore} from './useAppSettingsStore';

describe('useNavigationStore.regionData', () => {
    afterEach(() => {
        useAppSettingsStore().region = 'bw';
    });

    it('returns BW data by default', () => {
        const nav = useNavigationStore();
        expect(nav.regionData.folders[0].name).toBe('Landkreis Böblingen (BB)');
    });

    it('returns RLP data when region is set to rlp', () => {
        useAppSettingsStore().region = 'rlp';
        const nav = useNavigationStore();
        expect(nav.regionData.folders[0].name).toBe('Fw/Kats');
    });

    it('falls back to BW data for an unknown region', () => {
        useAppSettingsStore().region = 'does-not-exist';
        const nav = useNavigationStore();
        expect(nav.regionData.folders[0].name).toBe('Landkreis Böblingen (BB)');
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test stores/useNavigationStore.test.ts`
Expected: FAIL — `useAppSettingsStore().region` is `undefined` and/or `nav.regionData` is `undefined`.

- [ ] **Step 3: Add the `region` field to settings**

Modify `stores/useAppSettingsStore.ts` state from:

```ts
    state: () => ({
        modalTimer: null as NodeJS.Timeout | null,
        modalPostAction: {} as Function,
        modalTimeout: 5, // Standard Timeout von 5 Sekunden
        debug: false,
    }),
```

to:

```ts
    state: () => ({
        modalTimer: null as NodeJS.Timeout | null,
        modalPostAction: {} as Function,
        modalTimeout: 5, // Standard Timeout von 5 Sekunden
        debug: false,
        region: 'bw' as string,
    }),
```

- [ ] **Step 4: Replace the static folderData import with the regionData getter**

Modify `stores/useNavigationStore.ts` to the following full content:

```ts
// /stores/useNavigationStore.ts
import type {Folder, Group, Root} from "~/types/interfaces";
import {regions} from '@/data/regions';
import {useAppSettingsStore} from '@/stores/useAppSettingsStore';

export const useNavigationStore = defineStore('navigation', {
    state: () => ({
        currentLevel: 1, // Gibt an, auf welcher Ebene wir uns befinden (0 = Root, 1 = erste Ebene, usw.)
        currentFolder: null as Folder | null,  // Der aktuelle Ordner, wenn wir tiefer als die Root-Ebene sind
        currentGroup: null as Group | null, // Die aktuelle Gruppe, wenn eine ausgewählt ist
        path: [] as string[], // Der Navigationspfad
        numberSearch: '',
    }),

    getters: {
        regionData(): Root {
            const settings = useAppSettingsStore();
            return regions.find(r => r.id === settings.region)?.data ?? regions[0].data;
        },
    },

    actions: {
        initialize(selectedGroup?: Group) {
            if (selectedGroup) {
                const {group, folder} = this.findGroupByNumber(selectedGroup.number) || {group: null, folder: null};

                if (folder) {
                    const path = this.getFolderPath(folder.name);
                    this.path = path;
                    this.currentFolder = folder;
                    this.currentLevel = this.path.length + 1;
                    this.currentGroup = group;
                } else {
                    console.warn("Ordner oder Gruppe nicht gefunden.");
                }
            } else {
                this.currentLevel = 1;
                this.currentFolder = this.regionData.folders[0];
                this.currentGroup = null;
                this.path = [];
            }
        },

        navigateUp() {
            if (this.currentLevel > 1) {
                this.currentLevel--;

                const parentFolder = this.path[this.path.length - 1]; // letzten Parent-Ordner merken

                if (this.path.length == 0) {
                    this.path.pop();
                    this.currentFolder = this.regionData.folders.find(f => f.name === parentFolder) || null;
                    this.currentGroup = null;
                } else {
                    this.currentFolder = this.getFolderByPath(this.path);
                    this.path.pop();
                    if (this.currentFolder.groups?.length > 0) {
                        this.currentGroup = this.currentFolder.groups[0];
                    } else {
                        this.currentGroup = null;
                    }
                }

            }
        },

        navigateDown() {
            if (this.currentFolder.subFolders?.length > 0) {
                this.currentLevel++;
                this.path.push(this.currentFolder.name);

                this.currentFolder = this.currentFolder.subFolders[0];
                if (this.currentFolder.groups?.length > 0) {
                    this.currentGroup = this.currentFolder.groups[0];
                } else {
                    this.currentGroup = null;
                }
            }
        },

        navigateVertical(direction: 'left' | 'right') {
            console.log("Navigate", direction, "on [", ...this.path, "] (", this.currentLevel, ")");

            const curParentFolder = this.getFolderByPath(this.path);

            if (!curParentFolder) { // wir sind auf Root-Level
                this.navigateThrough(this.regionData.folders, direction);
            } else if (curParentFolder.subFolders) { // wir sind auf einer Unterebene
                this.navigateThrough(curParentFolder.subFolders, direction);
            }


        },

        navigateThrough(folders: Folder[], direction: 'left' | 'right') {
            const currentIndex = folders.findIndex(f => f.name === this.currentFolder?.name);

            let nextIndex = 0;
            if (direction === 'right') {
                nextIndex = (currentIndex + 1) % folders.length;
            } else if (direction === 'left') {
                nextIndex = (currentIndex - 1 + folders.length) % folders.length;
            }

            switch (direction) {
                case 'left':
                    this.currentFolder = folders[nextIndex];
                    if (this.currentFolder.groups?.length > 0) {
                        this.currentGroup = this.currentFolder.groups[0];
                    } else {
                        this.currentGroup = null;
                    }
                    break;
                case 'right':
                    this.currentFolder = folders[nextIndex];
                    if (this.currentFolder.groups?.length > 0) {
                        this.currentGroup = this.currentFolder.groups[0];
                    } else {
                        this.currentGroup = null;
                    }
                    break;
                default:
                    console.log("Unkown direction!");
                    break;
            }
        },

        navigateGroup(direction: 'clockwise' | 'counterclockwise') {
            if (this.currentFolder === null || this.currentGroup === null) {
                console.warn('Navigieren nicht möglich, da kein Order oder keine Gruppe gewählt ist.');
                return;
            }

            const curFolder = this.findFolder(this.currentFolder.name, this.currentGroup.name);
            console.log(curFolder);
            if (curFolder?.groups && curFolder.groups.length > 0) {
                const currentIndex = curFolder.groups.findIndex(g => g.name === this.currentGroup?.name);
                console.log("Current: ", currentIndex);

                let nextIndex = currentIndex;
                if (direction === 'clockwise') {
                    nextIndex = (currentIndex + 1) % curFolder.groups.length;
                } else if (direction === 'counterclockwise') {
                    nextIndex = (currentIndex - 1 + curFolder.groups.length) % curFolder.groups.length;
                }
                console.log("Next: ", nextIndex);

                this.currentGroup = curFolder?.groups[nextIndex];
            }

        },

        navigateByNumber(groupNumber: string) {
            this.currentFolder = null;
            this.currentGroup = null;

            this.numberSearch += groupNumber;

            console.log('Searching with group ', this.numberSearch);
            const {group, folder} = this.findGroupByNumber(this.numberSearch) ?? {};

            if (group && folder) {
                console.log('Found ', group.name, ' and ', folder.name);
                this.currentGroup = group;
                this.currentFolder = folder;
                this.path = this.getFolderPath(folder.name);
                this.currentLevel = this.path.length + 1;
                this.numberSearch = '';
                return;
            }

            console.warn('Did not find group for', this.numberSearch);
        },

        findFolder(folder: string, groupName: string) {
            function searchRoot(root: Root): Folder | null {
                for (const folder of root.folders) {
                    const found = searchFolders(folder);
                    if (found) {
                        return found;
                    }
                }

                return null;
            }

            function searchFolders(currentFolder: Folder): Folder | null {
                // Wenn der aktuelle Ordner dem gesuchten Namen entspricht
                if (currentFolder.name === folder) {
                    // Falls der Ordner Gruppen hat, suchen wir nach der passenden Gruppe
                    if (currentFolder.groups) {
                        const foundGroup = currentFolder.groups.find(
                            (group: Group) => group.name === groupName
                        );
                        if (foundGroup) {
                            return currentFolder;
                        }
                    }
                }

                // Falls der Ordner Unterordner hat, durchsuche sie rekursiv
                if (currentFolder.subFolders) {
                    for (const subFolder of currentFolder.subFolders) {
                        const result = searchFolders(subFolder);
                        if (result) {
                            return result;
                        }
                    }
                }

                // Wenn nichts gefunden wurde, gib null zurück
                return null;
            }

            return searchRoot(this.regionData);
        },

        getFolderPath(search: string): string[] {
            console.debug('Searching for folder', search);
            let path: string[] = [];

            for (const folder of this.regionData.folders) {
                const found = this.searchPath(search, folder, [folder.name]);
                if (found.length > 0) {
                    path.push(...found);
                    return path;
                }
            }

            console.debug('Found folder in', path);
            return path;
        },

        searchPath(search: string, currentFolder: Folder, currentPath: string[]): string[] {
            let path: string[] = [];

            console.debug('Searching for folder', search, 'inside', currentFolder.name);

            // Wenn der aktuelle Ordner dem gesuchten Namen entspricht
            if (currentFolder.name === search) {
                path.push(...currentPath);
                return path;
            }

            // Falls der Ordner Unterordner hat, durchsuche sie rekursiv
            if (currentFolder.subFolders) {
                for (const subFolder of currentFolder.subFolders) {
                    // wenn der Ordner bereits im currentFolder ist nicht weiter suchen
                    if (subFolder.name === search) {
                        return currentPath;
                    }

                    // ansonsten eine Ebene tiefer suchen
                    path.push(...this.searchPath(search, subFolder, [...currentPath, subFolder.name]));
                }
            }

            return path;
        },

        getFolderByPath(pathArray: string[]): Folder | null {
            console.log('getFolderByPath...');

            let root: Root = this.regionData;
            let currentFolder: Folder | null = null;

            for (const folderName of pathArray) {
                if (currentFolder) {
                    if (currentFolder.subFolders) {
                        const nextFolder: Folder | null = currentFolder.subFolders.find(
                            (subFolder) => subFolder.name === folderName
                        ) || null;

                        if (nextFolder) {
                            currentFolder = nextFolder;
                        } else {
                            console.warn(`Ordner "${folderName}" nicht gefunden.`);
                            return null;
                        }
                    }
                } else {
                    const nextFolder: Folder | null = root.folders.find(
                        (subFolder) => subFolder.name === folderName
                    ) || null;

                    if (nextFolder) {
                        currentFolder = nextFolder;
                    } else {
                        console.warn(`Ordner "${folderName}" nicht gefunden.`);
                    }
                }
            }

            return currentFolder;
        },

        findGroupByNumber(groupNumber: number): { group: Group; folder: Folder } | null {
            console.log('Searching for', groupNumber);

            function searchFolders(currentFolder: Folder): { group: Group; folder: Folder } | null {
                // Falls der Ordner Gruppen hat, suchen wir nach der passenden Gruppe
                if (currentFolder.groups) {
                    const foundGroup = currentFolder.groups.find(
                        (group: Group) => group.number == groupNumber
                    );
                    if (foundGroup) {
                        return {group: foundGroup, folder: currentFolder};
                    }
                }

                // Falls der Ordner Unterordner hat, durchsuche sie rekursiv
                if (currentFolder.subFolders) {
                    for (const subFolder of currentFolder.subFolders) {
                        const result = searchFolders(subFolder);
                        if (result) {
                            return result;
                        }
                    }
                }

                // Wenn nichts gefunden wurde, gib null zurück
                return null;
            }

            for (const folder of this.regionData.folders) {
                const found = searchFolders(folder);
                if (found) {
                    return found;
                }
            }
            return null;
        },

    },
});
```

- [ ] **Step 5: Run test to verify it passes**

Run: `pnpm test stores/useNavigationStore.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 6: Run the full test suite**

Run: `pnpm test`
Expected: PASS (6 tests total across both test files)

- [ ] **Step 7: Commit**

```bash
git add stores/useAppSettingsStore.ts stores/useNavigationStore.ts stores/useNavigationStore.test.ts
git commit -m "feat: add region setting and regionData getter, drop static folderData import"
```

---

### Task 8: Region-aware group editor page

**Files:**
- Modify: `pages/groups.vue`

- [ ] **Step 1: Replace the static import with the navigation store's regionData**

Modify `pages/groups.vue` script block from:

```ts
<script setup lang="ts">
import {rlpFolderData as folderData} from "~/data/regions/rlp";

const folderDataRef = ref(folderData);
const fileInput = ref<HTMLInputElement | null>(null);

function downloadFolderData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(folderData, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", "folderData.json");
  document.body.appendChild(downloadAnchorNode); // Required for Firefox
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}

function triggerFileInput() {
  fileInput.value?.click();
}

function uploadFolderData(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const result = e.target?.result;
      if (typeof result === 'string') {
        const parsedData = JSON.parse(result);
        Object.assign(folderDataRef.value, parsedData); // Verwende Object.assign, um die Werte zu aktualisieren
        alert('Folder data successfully imported!');
        fileInput.value!.value = ""; // Reset file input to allow uploading the same file again if needed
      }
    } catch (error) {
      alert('Failed to import folder data. Please make sure the file is valid JSON.');
      fileInput.value!.value = ""; // Reset file input to allow uploading the same file again if needed
    }
  };
  reader.readAsText(file);
}
</script>
```

to:

```ts
<script setup lang="ts">
import {useNavigationStore} from "~/stores/useNavigationStore";

const navigation = useNavigationStore();
const folderDataRef = ref(navigation.regionData);
const fileInput = ref<HTMLInputElement | null>(null);

function downloadFolderData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(navigation.regionData, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", "folderData.json");
  document.body.appendChild(downloadAnchorNode); // Required for Firefox
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}

function triggerFileInput() {
  fileInput.value?.click();
}

function uploadFolderData(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const result = e.target?.result;
      if (typeof result === 'string') {
        const parsedData = JSON.parse(result);
        Object.assign(folderDataRef.value, parsedData); // Verwende Object.assign, um die Werte zu aktualisieren
        alert('Folder data successfully imported!');
        fileInput.value!.value = ""; // Reset file input to allow uploading the same file again if needed
      }
    } catch (error) {
      alert('Failed to import folder data. Please make sure the file is valid JSON.');
      fileInput.value!.value = ""; // Reset file input to allow uploading the same file again if needed
    }
  };
  reader.readAsText(file);
}
</script>
```

(Template is unchanged — `:folder="folderDataRef"` still binds correctly.)

- [ ] **Step 2: Manual verification**

Run: `pnpm dev`, open `/groups`. Tree view should show the BW Böblingen structure by default (region defaults to `'bw'`).

- [ ] **Step 3: Commit**

```bash
git add pages/groups.vue
git commit -m "feat: read group editor data from the active region"
```

---

### Task 9: Device + region selectors in settings

**Files:**
- Modify: `components/ConfigurationSettings.vue`

- [ ] **Step 1: Add imports for the two option lists**

Modify `components/ConfigurationSettings.vue` script block from:

```ts
<script lang="ts" setup>
import {useDeviceStore} from "~/stores/useDeviceStore";
import {useAppSettingsStore} from "~/stores/useAppSettingsStore";

const device = useDeviceStore();
const settings = useAppSettingsStore();
const navigation = useNavigationStore();
```

to:

```ts
<script lang="ts" setup>
import {useDeviceStore} from "~/stores/useDeviceStore";
import {useAppSettingsStore} from "~/stores/useAppSettingsStore";
import {deviceProfiles} from "~/data/deviceProfiles";
import {regions} from "~/data/regions";

const device = useDeviceStore();
const settings = useAppSettingsStore();
const navigation = useNavigationStore();
```

(Rest of the script block is unchanged.)

- [ ] **Step 2: Add the two select fields to the template**

Modify the template's `<div class="mb-4 space-y-2">` block — insert two new fields right after the existing timeout `<div>` (before the `hasManDownFeature` `<div>`):

```html
      <div>
        <label for="deviceModel" class="block text-sm font-medium text-gray-700">Gerätetyp</label>
        <select id="deviceModel" v-model="device.deviceModel"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-md">
          <option v-for="profile in deviceProfiles" :key="profile.id" :value="profile.id">{{ profile.label }}</option>
        </select>
      </div>

      <div>
        <label for="region" class="block text-sm font-medium text-gray-700">Bundesland</label>
        <select id="region" v-model="settings.region"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-md">
          <option v-for="region in regions" :key="region.id" :value="region.id">{{ region.label }}</option>
        </select>
      </div>
```

- [ ] **Step 3: Manual verification**

Run: `pnpm dev`, open the app, expand configuration settings (desktop view, `ConfigurationSettings` is shown under `lg:block` on the homepage). Confirm:
  - Switching "Gerätetyp" to "MRT SCC3" or "Bedienhörer HBC3" hides the antenna; switching back to "HRT SC20" shows it again.
  - Switching "Bundesland" to "Rheinland-Pfalz" and opening `/groups` shows the RLP tree ("Fw/Kats" as first folder); switching back to "Baden-Württemberg" shows "Landkreis Böblingen (BB)".

- [ ] **Step 4: Commit**

```bash
git add components/ConfigurationSettings.vue
git commit -m "feat: add device and region selectors to configuration settings"
```

---

## Self-Review Notes

- **Spec coverage:** Device profiles (Task 2-3), region data BW+RLP (Task 4-6), region switching + regionData getter (Task 7), consuming pages/components (Task 8-9). All spec sections have a task.
- **Type consistency:** `DeviceProfile.hasAntenna`/`label`/`id` used identically in Task 2 (definition), Task 3 (RadioDevice/Screen), Task 9 (select). `Region.id`/`label`/`data` used identically in Task 6 (definition), Task 7 (regionData getter), Task 9 (select). `regionData` getter name matches everywhere it's referenced (Task 7, 8, 9).
- **Known limitation documented inline in Task 5** (shared DMO channel numbers vs. first-match `findGroupByNumber`) rather than silently glossed over.
