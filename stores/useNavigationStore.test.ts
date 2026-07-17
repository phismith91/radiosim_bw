import {describe, it, expect, afterEach} from 'vitest';
import {useNavigationStore} from './useNavigationStore';
import {useAppSettingsStore} from './useAppSettingsStore';
import {Mode} from '~/types/interfaces';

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
