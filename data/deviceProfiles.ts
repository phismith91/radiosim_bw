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
