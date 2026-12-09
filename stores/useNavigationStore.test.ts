import {describe, it, expect, afterEach} from 'vitest';
import {useNavigationStore} from './useNavigationStore';
import {useAppSettingsStore} from './useAppSettingsStore';
import {Mode, type Folder} from '~/types/interfaces';
import {regions} from '~/data/regions';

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

describe('useNavigationStore.initialize', () => {
    afterEach(() => {
        useAppSettingsStore().region = 'bw';
    });

    it('resets currentFolder to regionData.folders[0] and currentGroup to null', () => {
        const nav = useNavigationStore();

        nav.currentFolder = {id: 999, name: 'Some Stale Folder'};
        nav.currentGroup = {number: 999, name: 'Stale Group', mode: Mode.DMO};
        nav.path = ['Some Stale Folder'];
        nav.currentLevel = 2;

        nav.initialize();

        expect(nav.currentFolder).toEqual(nav.regionData.folders[0]);
        expect(nav.currentGroup).toBeNull();
    });
});

describe('useNavigationStore with duplicate group numbers', () => {
    it('reopens every group of every region on exactly that group', () => {
        const nav = useNavigationStore();
        const check = (folder: Folder) => {
            for (const group of folder.groups ?? []) {
                nav.initialize();
                nav.initialize(group);
                expect(nav.currentGroup?.name).toBe(group.name);
            }
            folder.subFolders?.forEach(check);
        };
        for (const region of regions) {
            useAppSettingsStore().region = region.id;
            region.data.folders.forEach(check);
        }
        useAppSettingsStore().region = 'bw';
    });
});

describe('useNavigationStore.navigateDown', () => {
    it('does nothing while a typed number has no match yet', () => {
        const nav = useNavigationStore();
        nav.initialize();
        nav.numberSearch = '';
        nav.navigateByNumber('1');

        expect(() => nav.navigateDown()).not.toThrow();
        expect(nav.currentFolder).toBeNull();
    });
});

describe('useAppSettingsStore.setRegion', () => {
    afterEach(() => {
        localStorage.clear();
        useAppSettingsStore().$reset();
    });

    it('keeps the region after a reload', () => {
        const settings = useAppSettingsStore();
        settings.setRegion('rlp');
        settings.$reset(); // re-runs state(), like a page reload

        expect(settings.region).toBe('rlp');
    });
});

describe('BW data matches Digitalfunkatlas Mai 2026', () => {
    it.each([
        [1481, 'WF Daimler AG (FW BB LG SID)'],
        [1487, 'WF Dr.Ing.h.c.F. Porsche AG (FW BB LG WEP)'],
        [319, '319_F'],
        [326, '326_F (Ausbildung)'],
        [3675, 'BW BOS BB 05'],
    ])('finds %i', (number, name) => {
        useAppSettingsStore().region = 'bw';
        expect(useNavigationStore().findGroupByNumber(number)?.group.name).toBe(name);
    });
});
