/**
 * Store for the part page: one part with its stock and recent demand, with loading and error state.
 */
import { action, makeObservable, observable, runInAction } from 'mobx';

import { DataResponse, PartDetail } from '../common/types';
import api from '../config/api';
import { services } from '../config/services';

import { IPartDetailStore } from './interfaces';

export class PartDetailStore implements IPartDetailStore {
	part: PartDetail | null = null;
	loading = false;
	error: string | null = null;

	private requestedId: number | null = null;

	constructor() {
		makeObservable(this, {
			part: observable.ref,
			loading: observable,
			error: observable,
			loadPart: action
		});
	}

	async loadPart(id: number): Promise<void> {
		this.requestedId = id;
		this.loading = true;
		this.error = null;
		this.part = null;
		try {
			const response = await api.get<DataResponse<PartDetail>>(services.PART(id));
			if (this.requestedId !== id) {
				return;
			}
			runInAction(() => {
				this.part = response.data;
				this.loading = false;
			});
		} catch (error) {
			if (this.requestedId !== id) {
				return;
			}
			runInAction(() => {
				this.error = api.getErrorMessage(error);
				this.loading = false;
			});
		}
	}
}
