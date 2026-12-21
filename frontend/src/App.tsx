/**
 * Root component: provides the stores and the router, and declares the routes.
 */
import React from 'react';
import { Redirect, Route, Router, Switch } from 'react-router-dom';

import Layout from './components/Layout';
import { history, ROUTES } from './config/routes';
import AtRisk from './routes/AtRisk';
import PartDetail from './routes/PartDetail';
import Parts from './routes/Parts';
import Supersessions from './routes/Supersessions';
import { stores } from './stores';
import { StoreContext } from './stores/StoreContext';

const App: React.FC = () => (
	<StoreContext.Provider value={stores}>
		<Router history={history}>
			<Layout>
				<Switch>
					<Route path={ROUTES.AT_RISK} component={AtRisk} />
					<Route path={ROUTES.PART} component={PartDetail} />
					<Route path={ROUTES.PARTS} component={Parts} />
					<Route path={ROUTES.SUPERSESSIONS} component={Supersessions} />
					<Redirect to={ROUTES.PARTS} />
				</Switch>
			</Layout>
		</Router>
	</StoreContext.Provider>
);

App.displayName = 'App';

export default App;
