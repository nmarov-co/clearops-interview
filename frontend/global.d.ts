/**
 * Ambient type declarations: Less CSS modules and build-time constants injected by webpack's DefinePlugin.
 */

/** Class name map of a Less CSS module. */
type Styles = Readonly<Record<string, string>>;

declare module '*.module.less' {
	const styles: Styles;
	export default styles;
}

/** Base path of the REST API, injected at build time. */
declare const API_BASE_URL: string;

/** Global (non-module) stylesheets imported for their side effects. */
declare module '*.less';
