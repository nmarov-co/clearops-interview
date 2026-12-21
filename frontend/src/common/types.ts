/**
 * Shared API types mirroring the backend response envelopes and DTOs.
 */

/** Envelope for a single item. */
export interface DataResponse<T> {
	data: T;
}

/** Envelope for a page of items. Pages are zero-based. */
export interface PagedResponse<T> {
	content: T[];
	page: number;
	size: number;
	totalElements: number;
	totalPages: number;
}

/** Error body returned by every endpoint. */
export interface ErrorResponse {
	status: number;
	error: string;
	message: string;
	path: string;
	timestamp: string;
}

/** A part as listed in the parts table. */
export interface Part {
	id: number;
	sku: string;
	name: string;
	category: string;
	onHand: number;
	onOrder: number;
}

/** Demand of one day. Only days with demand are listed. */
export interface DemandPoint {
	day: string;
	quantity: number;
}

/** A single part with its stock details and recent demand history. */
export interface PartDetail {
	id: number;
	sku: string;
	name: string;
	category: string;
	onHand: number;
	onOrder: number;
	onOrderEta: string | null;
	stockUpdatedAt: string | null;
	recentDemand: DemandPoint[];
}

/** Kind of a supersession link. Informational links never change stock, demand or orders. */
export type SupersessionType = 'REPLACEMENT' | 'INFORMATIONAL';

/** One stored link: `oldQuantity` units of the old part are replaced by `newQuantity` units of the new part. */
export interface Supersession {
	id: number;
	oldPartId: number;
	oldSku: string;
	newPartId: number;
	newSku: string;
	startDate: string;
	type: SupersessionType;
	oldQuantity: number;
	newQuantity: number;
}
