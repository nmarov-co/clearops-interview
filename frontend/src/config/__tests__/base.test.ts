/**
 * Tests of the translation helpers.
 */
import { t, tt } from '../base';

describe('translation helpers', () => {
	it('t returns the source text', () => {
		expect(t('Parts', 'parts.page')).toBe('Parts');
	});

	it('tt interpolates named placeholders and keeps unknown ones', () => {
		expect(tt('Page {page} of {total} ({other})', 'pagination', { page: 2, total: 5 })).toBe('Page 2 of 5 ({other})');
	});
});
