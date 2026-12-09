// /data/regions/bw.ts
import {Mode, type Root} from "~/types/interfaces";

/**
 * TMO & DMO Gruppenmatrix Landkreis Böblingen (BB) - Baden-Württemberg
 * Quelle: Digitalfunkatlas Baden-Württemberg, Stand Mai 2026, S. 21-23
 * (Ministerium des Inneren, für Digitalisierung und Kommunen), abgeglichen am 09.12.2026
 * https://www.lfs-bw.de/fileadmin/LFS-BW/themen/technik/funk/digitalfunk/dokumente/Digitalfunkatlas_BW.pdf
 * SHA-256: 5944e46df672a532b146cf3914360e009d05e6fc485a7664e7a09f48d1325f68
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
                                {name: "WF Daimler AG (FW BB LG SID)", number: 1481, mode: Mode.TMO},
                                {name: "WF Dr.Ing.h.c.F. Porsche AG (FW BB LG WEP)", number: 1487, mode: Mode.TMO},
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
                        {name: "BW BOS BB 01", number: 3671, mode: Mode.TMO},
                        {name: "BW BOS BB 02", number: 3672, mode: Mode.TMO},
                        {name: "BW BOS BB 03", number: 3673, mode: Mode.TMO},
                        {name: "BW BOS BB 04", number: 3674, mode: Mode.TMO},
                        {name: "BW BOS BB 05", number: 3675, mode: Mode.TMO},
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
                {
                    id: 21,
                    name: "DMO Abschnitt/Ausbildung",
                    groups: [
                        {name: "319_F", number: 319, mode: Mode.DMO},
                        {name: "320_F", number: 320, mode: Mode.DMO},
                        {name: "321_F", number: 321, mode: Mode.DMO},
                        {name: "322_F", number: 322, mode: Mode.DMO},
                        {name: "323_F", number: 323, mode: Mode.DMO},
                        {name: "324_F", number: 324, mode: Mode.DMO},
                        {name: "325_F (Ausbildung)", number: 325, mode: Mode.DMO},
                        {name: "326_F (Ausbildung)", number: 326, mode: Mode.DMO},
                    ],
                },
            ],
        },
    ],
};
