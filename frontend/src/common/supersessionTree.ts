/**
 * Groups stored supersession links into trees for display. The links are shown exactly as stored: no start-date
 * filtering, no chain resolution and no ratio arithmetic.
 */
import { Supersession } from './types';

/** A part in a supersession tree and the link that leads to it. */
export interface SupersessionNode {
	partId: number;
	sku: string;
	/** The link from the parent to this part; null for the root of a tree. */
	link: Supersession | null;
	/** True when the part was already expanded elsewhere; its own links are not followed again. */
	repeated: boolean;
	/** The parts that replace this part, in link order. */
	children: SupersessionNode[];
}

/**
 * Builds one tree per root part. A root is a part that is replaced but replaces nothing. Links that are not
 * reachable from a root (a loop) start their own tree at their first old part.
 * @param links - Stored links in display order.
 * @returns The trees in the order of their first link.
 */
export const buildSupersessionTrees = (links: Supersession[]): SupersessionNode[] => {
	const linksByOldPart = new Map<number, Supersession[]>();
	const skus = new Map<number, string>();
	const newPartIds = new Set<number>();
	links.forEach((link) => {
		linksByOldPart.set(link.oldPartId, [...(linksByOldPart.get(link.oldPartId) ?? []), link]);
		skus.set(link.oldPartId, link.oldSku);
		skus.set(link.newPartId, link.newSku);
		newPartIds.add(link.newPartId);
	});

	const expanded = new Set<number>();
	const build = (partId: number, link: Supersession | null): SupersessionNode => {
		const sku = skus.get(partId);
		if (expanded.has(partId)) {
			return { partId, sku, link, repeated: true, children: [] };
		}
		expanded.add(partId);
		const children = (linksByOldPart.get(partId) ?? []).map((child) => build(child.newPartId, child));
		return { partId, sku, link, repeated: false, children };
	};

	const oldPartIds = [...linksByOldPart.keys()];
	const roots = oldPartIds.filter((partId) => !newPartIds.has(partId)).map((partId) => build(partId, null));
	const loops = oldPartIds.filter((partId) => !expanded.has(partId)).map((partId) => build(partId, null));
	return [...roots, ...loops.filter((node) => !node.repeated)];
};
