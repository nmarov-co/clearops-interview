/**
 * Application entry point: loads global styles and mounts the root component.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import './styles/global.less';

const container = document.getElementById('root');
createRoot(container).render(
	<React.StrictMode>
		<App />
	</React.StrictMode>
);
