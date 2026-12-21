/**
 * Store for the supersession links page: the stored links, grouped into trees, with loading and error state.
 */
import { action, computed, makeObservable, observable, runInAction } from 'mobx';

import { buildSupersessionTrees, SupersessionNode } from '../common/supersessionTree';
import { PagedResponse, Supersession } from '../common/types';
import api from '../config/api';
import { services } from '../config/services';

import { ISupersessionsStore } from './interfaces';

/** Largest page the backend serves (ADR 0005). */
const MAX_PAGE_SIZE = 100;

export class SupersessionsStore implements ISupersessionsStore {
	links: Supersession[] = [];
	totalElements = 0;
	loading = false;
	error: string | null = null;

	constructor() {
		makeObservable(this, {
			links: observable.ref,
			totalElements: observable,
			loading: observable,
			error: observable,
			trees: computed,
			isEmpty: computed,
			isTruncated: computed,
			loadSupersessions: action
		});
	}

	get trees(): SupersessionNode[] {
		return buildSupersessionTrees(this.links);
	}

	get isEmpty(): boolean {
		return !this.loading && !this.error && this.links.length === 0;
	}

	get isTruncated(): boolean {
		return this.totalElements > this.links.length;
	}

	async loadSupersessions(): Promise<void> {
		this.loading = true;
		this.error = null;
		try {
			const response = await api.get<PagedResponse<Supersession>>(services.SUPERSESSIONS, {
				page: 0,
				size: MAX_PAGE_SIZE
			});
			runInAction(() => {
				this.links = response.content;
				this.totalElements = response.totalElements;
				this.loading = false;
			});
		} catch (error) {
			runInAction(() => {
				this.links = [];
				this.totalElements = 0;
				this.error = api.getErrorMessage(error);
				this.loading = false;
			});
		}
	}
}
