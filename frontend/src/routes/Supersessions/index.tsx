/**
 * Supersessions route: shows which parts replace which, as stored. It is a read-only reference for planners.
 */
import { observer } from 'mobx-react';
import React, { useEffect } from 'react';

import SupersessionTrees from '../../components/SupersessionTrees';
import { t } from '../../config/base';
import { useStores } from '../../hooks/useStores';

import importedStyles from './Supersessions.module.less';

const styles: Styles = importedStyles;

const Supersessions: React.FC = () => {
	const { supersessions } = useStores();

	useEffect(() => {
		supersessions.loadSupersessions();
	}, [supersessions]);

	return (
		<section className={styles.supersessions} data-testid="supersessions-page">
			<h2 className={styles.heading}>{t('Supersessions', 'supersessions.page')}</h2>
			<p className={styles.hint}>
				{t(
					'The links as stored. A part is replaced by the parts below it. The ratio reads old units : new units. ' +
						'Links are shown regardless of their start date.',
					'supersessions.page'
				)}
			</p>
			<SupersessionTrees />
		</section>
	);
};

Supersessions.displayName = 'Supersessions';

export default observer(Supersessions);
