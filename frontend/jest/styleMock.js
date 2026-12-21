/**
 * Jest stand-in for Less CSS modules: every class name resolves to its own key.
 */
module.exports = new Proxy(
	{},
	{
		get: (_target, key) => (key === '__esModule' ? false : key)
	}
);
