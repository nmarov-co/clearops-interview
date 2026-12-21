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

/**
 * One part projected to run out within the horizon. On hand and on order are the numbers the projection started from.
 */
export interface AtRiskPart {
	partId: number;
	sku: string;
	name: string;
	category: string;
	/** Units held in the warehouse now, as merged into the successor part. */
	onHand: number;
	/** Units ordered from the supplier that have not arrived, as merged into the successor part. */
	onOrder: number;
	/** Earliest arrival date of the on-order units, or null when none have a date. */
	onOrderEta: string | null;
	/** Average units demanded per day over the window the projection uses. */
	avgDailyDemand: number;
	/** Days remaining before the part runs out, given the horizon; 0 means it already runs out or is about to. */
	daysRemaining: number;
	/** Number of days the projection covers, as requested by the planner. */
	horizonDays: number;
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
