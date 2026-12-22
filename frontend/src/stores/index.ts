/**
 * Singleton store instances used by the application.
 */
import { AppParamsStore } from './AppParamsStore';
import { AtRiskStore } from './AtRiskStore';
import { IStores } from './interfaces';
import { PartDetailStore } from './PartDetailStore';
import { PartsStore } from './PartsStore';
import { SupersessionsStore } from './SupersessionsStore';

/**
 * Creates a fresh set of stores. The app uses the `stores` singleton; tests create their own set.
 * @returns A new set of stores wired together.
 */
export const createStores = (): IStores => {
	const appParams = new AppParamsStore();
	return {
		appParams,
		parts: new PartsStore(appParams),
		atRisk: new AtRiskStore(),
		supersessions: new SupersessionsStore(),
		partDetail: new PartDetailStore()
	};
};

export const stores: IStores = createStores();

export type { IAppParamsStore, IAtRiskStore, IPartDetailStore, IPartsStore, ISupersessionsStore, IStores } from './interfaces';
