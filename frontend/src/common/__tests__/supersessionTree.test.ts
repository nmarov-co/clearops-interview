/**
 * Tests of buildSupersessionTrees: chains, parts replaced twice, loops and empty input.
 */
import { buildSupersessionTrees, SupersessionNode } from '../supersessionTree';

import { link, mixedLinks } from './data';

/**
 * Flattens a tree into SKUs in display order.
 * @param node - Tree root.
 * @returns The SKU of the node followed by those of its descendants.
 */
const skus = (node: SupersessionNode): string[] => [node.sku, ...node.children.flatMap(skus)];

describe('buildSupersessionTrees', () => {
	it('returns no trees for no links', () => {
		expect(buildSupersessionTrees([])).toEqual([]);
	});

	it('follows a chain from its first part', () => {
		const trees = buildSupersessionTrees([link(1, 'FLT-1', 'FLT-2'), link(2, 'FLT-2', 'FLT-3')]);

		expect(trees).toHaveLength(1);
		expect(skus(trees[0])).toEqual(['FLT-1', 'FLT-2', 'FLT-3']);
		expect(trees[0].link).toBeNull();
		expect(trees[0].children[0].link.id).toBe(1);
	});

	it('shows a part that was replaced twice with both replacements as children', () => {
		const trees = buildSupersessionTrees([link(1, 'BLT-1', 'BLT-2'), link(2, 'BLT-1', 'BLT-3')]);

		expect(trees).toHaveLength(1);
		expect(trees[0].children.map((child) => child.sku)).toEqual(['BLT-2', 'BLT-3']);
	});

	it('keeps the stored ratio and type of each link', () => {
		const trees = buildSupersessionTrees(mixedLinks);
		const chain = trees.find((tree) => tree.sku === 'FLT-1');

		expect(chain.children[0].link).toMatchObject({ oldQuantity: 1, newQuantity: 2, type: 'REPLACEMENT' });
		expect(chain.children[0].children[0].link).toMatchObject({ oldQuantity: 1, newQuantity: 3, type: 'INFORMATIONAL' });
	});

	it('starts a tree at the first part of a loop and marks the way back as repeated', () => {
		const trees = buildSupersessionTrees([link(5, 'LP-1', 'LP-2'), link(6, 'LP-2', 'LP-1')]);

		expect(trees).toHaveLength(1);
		expect(skus(trees[0])).toEqual(['LP-1', 'LP-2', 'LP-1']);
		const back = trees[0].children[0].children[0];
		expect(back.repeated).toBe(true);
		expect(back.children).toEqual([]);
	});

	it('builds one tree per family: roots first, loops after', () => {
		const trees = buildSupersessionTrees(mixedLinks);

		expect(trees.map((tree) => tree.sku)).toEqual(['BLT-1', 'FLT-1', 'LP-1']);
	});
});
