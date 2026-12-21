/**
 * Store for the parts list: filters, paging, loaded rows, and loading and error state.
 */
import { action, computed, makeObservable, observable, runInAction } from 'mobx';

import { PagedResponse, Part, DataResponse } from '../common/types';
import api from '../config/api';
import { services } from '../config/services';

import { IAppParamsStore, IPartsStore } from './interfaces';

export class PartsStore implements IPartsStore {
	parts: Part[] = [];
	categories: string[] = [];
	search = '';
	category = '';
	page = 0;
	totalElements = 0;
	totalPages = 0;
	loading = false;
	error: string | null = null;

	private readonly appParams: IAppParamsStore;

	constructor(appParams: IAppParamsStore) {
		this.appParams = appParams;
		makeObservable(this, {
			parts: observable.ref,
			categories: observable.ref,
			search: observable,
			category: observable,
			page: observable,
			totalElements: observable,
			totalPages: observable,
			loading: observable,
			error: observable,
			isEmpty: computed,
			setSearch: action,
			setCategory: action,
			setPage: action,
			loadParts: action,
			loadCategories: action
		});
	}

	get isEmpty(): boolean {
		return !this.loading && !this.error && this.parts.length === 0;
	}

	setSearch(search: string): void {
		this.search = search;
		this.page = 0;
		this.loadParts();
	}

	setCategory(category: string): void {
		this.category = category;
		this.page = 0;
		this.loadParts();
	}

	setPage(page: number): void {
		this.page = page;
		this.loadParts();
	}

	async loadParts(): Promise<void> {
		this.loading = true;
		this.error = null;
		try {
			const response = await api.get<PagedResponse<Part>>(services.PARTS, {
				search: this.search.trim(),
				category: this.category,
				page: this.page,
				size: this.appParams.pageSize,
				sort: 'sku,asc'
			});
			runInAction(() => {
				this.parts = response.content;
				this.totalElements = response.totalElements;
				this.totalPages = response.totalPages;
				this.loading = false;
			});
		} catch (error) {
			runInAction(() => {
				this.parts = [];
				this.error = api.getErrorMessage(error);
				this.loading = false;
			});
		}
	}

	async loadCategories(): Promise<void> {
		try {
			const response = await api.get<DataResponse<string[]>>(services.CATEGORIES);
			runInAction(() => {
				this.categories = response.data;
			});
		} catch (error) {
			runInAction(() => {
				this.error = api.getErrorMessage(error);
			});
		}
	}
}
