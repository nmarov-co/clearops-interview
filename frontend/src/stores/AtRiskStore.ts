/**
 * Store for the at-risk parts page: the parts projected to run out within the horizon, most urgent first.
 */
import { action, computed, makeObservable, observable, runInAction } from 'mobx';

import { AtRiskPart, PagedResponse } from '../common/types';
import api from '../config/api';
import { services } from '../config/services';

import { IAtRiskStore } from './interfaces';

/** Largest page the backend serves (ADR 0005). */
const MAX_PAGE_SIZE = 100;
/** Days the projection covers, as chosen by the planner. */
const DEFAULT_HORIZON_DAYS = 14;

export class AtRiskStore implements IAtRiskStore {
	parts: AtRiskPart[] = [];
	horizonDays = DEFAULT_HORIZON_DAYS;
	totalElements = 0;
	loading = false;
	error: string | null = null;

	constructor() {
		makeObservable(this, {
			parts: observable.ref,
			horizonDays: observable,
			totalElements: observable,
			loading: observable,
			error: observable,
			isEmpty: computed,
			setHorizonDays: action,
			loadAtRiskParts: action
		});
	}

	get isEmpty(): boolean {
		return !this.loading && !this.error && this.parts.length === 0;
	}

	setHorizonDays(days: number): void {
		const horizon = Math.max(1, Math.min(90, Math.round(days)));
		this.horizonDays = horizon;
		this.loadAtRiskParts();
	}

	async loadAtRiskParts(): Promise<void> {
		this.loading = true;
		this.error = null;
		try {
			const response = await api.get<PagedResponse<AtRiskPart>>(services.AT_RISK_PARTS, {
				days: this.horizonDays,
				page: 0,
				size: MAX_PAGE_SIZE
			});
			runInAction(() => {
				this.parts = response.content;
				this.totalElements = response.totalElements;
				this.loading = false;
			});
		} catch (error) {
			runInAction(() => {
				this.parts = [];
				this.totalElements = 0;
				this.error = api.getErrorMessage(error);
				this.loading = false;
			});
		}
	}
}