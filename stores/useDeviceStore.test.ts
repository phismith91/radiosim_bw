import {describe, it, expect, afterEach} from 'vitest';
import {useDeviceStore} from './useDeviceStore';
import {Mode} from '~/types/interfaces';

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

describe('useDeviceStore.clearGroup', () => {
    it('resets group and folder to null', () => {
        const store = useDeviceStore();
        store.group = {number: 1, name: 'Testgruppe', mode: Mode.DMO};
        store.folder = {id: 1, name: 'Testordner'};

        store.clearGroup();

        expect(store.group).toBeNull();
        expect(store.folder).toBeNull();
    });
});
