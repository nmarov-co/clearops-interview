/**
 * Fixtures for supersession links.
 */
import { Supersession, SupersessionType } from '../types';

/**
 * Builds a link with defaults for everything a test does not care about.
 * @param id - Link id.
 * @param oldSku - SKU of the old part.
 * @param newSku - SKU of the new part.
 * @param overrides - Fields to override.
 * @returns A supersession link.
 */
export const link = (
	id: number,
	oldSku: string,
	newSku: string,
	overrides: Partial<Supersession> = {}
): Supersession => ({
	id,
	oldPartId: partIds[oldSku],
	oldSku,
	newPartId: partIds[newSku],
	newSku,
	startDate: '2026-11-01',
	type: 'REPLACEMENT' as SupersessionType,
	oldQuantity: 1,
	newQuantity: 1,
	...overrides
});

const partIds: Record<string, number> = {
	'FLT-1': 1,
	'FLT-2': 2,
	'FLT-3': 3,
	'BLT-1': 11,
	'BLT-2': 12,
	'BLT-3': 13,
	'LP-1': 21,
	'LP-2': 22
};

/** A chain with two ratios, a part replaced twice, and a loop, in backend order (old SKU, start date, id). */
export const mixedLinks: Supersession[] = [
	link(1, 'BLT-1', 'BLT-2', { startDate: '2026-10-01' }),
	link(2, 'BLT-1', 'BLT-3', { startDate: '2026-11-20', oldQuantity: 2, newQuantity: 1 }),
	link(3, 'FLT-1', 'FLT-2', { oldQuantity: 1, newQuantity: 2 }),
	link(4, 'FLT-2', 'FLT-3', { oldQuantity: 1, newQuantity: 3, type: 'INFORMATIONAL' }),
	link(5, 'LP-1', 'LP-2'),
	link(6, 'LP-2', 'LP-1')
];
