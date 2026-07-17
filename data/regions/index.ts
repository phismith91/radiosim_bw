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
