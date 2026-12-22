/**
 * Page frame: application header and the content area.
 */
import { observer } from 'mobx-react';
import React, { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

import { t } from '../../config/base';
import { ROUTES } from '../../config/routes';
import { useStores } from '../../hooks/useStores';

import importedStyles from './Layout.module.less';

const styles: Styles = importedStyles;

/** Props of the Layout component. */
export interface LayoutProps {
	/** Page content. */
	children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
	const { appParams } = useStores();

	return (
		<div className={styles.layout}>
			<header className={styles.header}>
				<h1 className={styles.title} data-testid="app-title">
					{t(appParams.appTitle, 'layout.header')}
				</h1>
				<nav className={styles.nav}>
					<NavLink
						to={ROUTES.PARTS}
						className={styles.navLink}
						activeClassName={styles.active}
						data-testid="nav-parts"
					>
						{t('Parts', 'layout.nav')}
					</NavLink>
					<NavLink
						to={ROUTES.AT_RISK}
						className={styles.navLink}
						activeClassName={styles.active}
						data-testid="nav-at-risk"
					>
						{t('At risk', 'layout.nav')}
					</NavLink>
					<NavLink
						to={ROUTES.SUPERSESSIONS}
						className={styles.navLink}
						activeClassName={styles.active}
						data-testid="nav-supersessions"
					>
						{t('Supersessions', 'layout.nav')}
					</NavLink>
				</nav>
			</header>
			<main className={styles.content}>{children}</main>
		</div>
	);
};

Layout.displayName = 'Layout';

export default observer(Layout);
