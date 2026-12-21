/**
 * Translation helpers. All user-visible text goes through `t` or `tt`.
 * This sandbox has no message catalogs, so both return the source text; `tt` interpolates `{name}` placeholders.
 */

/** Values substituted into `{name}` placeholders by `tt`. */
export type TranslationParams = Record<string, string | number>;

/**
 * Translates a text.
 * @param text - Source text in American English.
 * @param _context - Where the text is used, to disambiguate translations (for example 'parts.table').
 * @returns The translated text.
 */
export const t = (text: string, _context?: string): string => text;

/**
 * Translates a text and fills in `{name}` placeholders.
 * @param text - Source text with placeholders, for example 'Page {page} of {total}'.
 * @param context - Where the text is used.
 * @param params - Values for the placeholders. Unknown placeholders are left unchanged.
 * @returns The translated, interpolated text.
 */
export const tt = (text: string, context: string, params: TranslationParams): string =>
	t(text, context).replace(/\{(\w+)\}/g, (match: string, name: string) =>
		name in params ? String(params[name]) : match
	);
