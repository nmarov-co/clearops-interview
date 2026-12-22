/**
 * Interfaces of the MobX stores. Components depend on these, not on the store classes.
 */
import { SupersessionNode } from '../common/supersessionTree';
import { AtRiskPart, Part, PartDetail, Supersession } from '../common/types';

/** Application-level parameters. */
export interface IAppParamsStore {
	/** Title shown in the header and the browser tab. */
	appTitle: string;
	/** Number of rows per page in tables. */
	pageSize: number;
}

/** State and actions of the parts list. */
export interface IPartsStore {
	parts: Part[];
	categories: string[];
	search: string;
	category: string;
	page: number;
	totalElements: number;
	totalPages: number;
	loading: boolean;
	error: string | null;
	readonly isEmpty: boolean;
	setSearch(search: string): void;
	setCategory(category: string): void;
	setPage(page: number): void;
	loadParts(): Promise<void>;
	loadCategories(): Promise<void>;
}

/** State and actions of the part page. */
export interface IPartDetailStore {
	part: PartDetail | null;
	loading: boolean;
	error: string | null;
	loadPart(id: number): Promise<void>;
}

/** State and actions of the supersession links page. */
export interface ISupersessionsStore {
	links: Supersession[];
	totalElements: number;
	loading: boolean;
	error: string | null;
	/** The stored links grouped into trees, one per chain or family. */
	readonly trees: SupersessionNode[];
	readonly isEmpty: boolean;
	/** True when the backend holds more links than were loaded. */
	readonly isTruncated: boolean;
	loadSupersessions(): Promise<void>;
}

/** State and actions of the at-risk parts page. */
export interface IAtRiskStore {
	/** Parts projected to run out within the horizon, most urgent first. */
	parts: AtRiskPart[];
	/** Number of days the projection covers, as chosen by the planner. */
	horizonDays: number;
	totalElements: number;
	loading: boolean;
	error: string | null;
	readonly isEmpty: boolean;
	/** Sets the projection horizon and reloads the list. */
	setHorizonDays(days: number): void;
	loadAtRiskParts(): Promise<void>;
}

/** All stores provided through StoreContext. */
export interface IStores {
	appParams: IAppParamsStore;
	parts: IPartsStore;
	atRisk: IAtRiskStore;
	supersessions: ISupersessionsStore;
	partDetail: IPartDetailStore;
}
