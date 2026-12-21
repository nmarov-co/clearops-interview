/**
 * Babel configuration shared by webpack (babel-loader), Jest (babel-jest)
 * and webpack.config.babel.js (@babel/register).
 */
module.exports = (api) => {
	const isTest = api.env('test');
	return {
		presets: [
			['@babel/preset-env', isTest ? { targets: { node: 'current' } } : { bugfixes: true }],
			['@babel/preset-react', { runtime: 'automatic' }],
			['@babel/preset-typescript', { allowDeclareFields: true }]
		]
	};
};
