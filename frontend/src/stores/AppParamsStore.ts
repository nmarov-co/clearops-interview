/**
 * Store for application-level parameters.
 */
import { makeObservable, observable } from 'mobx';

import { APP_TITLE } from '../appSettings';

import { IAppParamsStore } from './interfaces';

export class AppParamsStore implements IAppParamsStore {
	appTitle = APP_TITLE;
	pageSize = 20;

	constructor() {
		makeObservable(this, {
			appTitle: observable,
			pageSize: observable
		});
	}
}
