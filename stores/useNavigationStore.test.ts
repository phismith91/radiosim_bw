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
