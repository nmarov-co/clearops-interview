/**
 * The stored supersession links as trees, with loading, error and empty states.
 */
import { observer } from 'mobx-react';
import React, { memo } from 'react';
import { Link } from 'react-router-dom';

import { SupersessionNode } from '../../common/supersessionTree';
import { t, tt } from '../../config/base';
import { partPath } from '../../config/routes';
import { useStores } from '../../hooks/useStores';

import importedStyles from './SupersessionTrees.module.less';

const styles: Styles = importedStyles;

/** Props of the SupersessionTreeNode component. */
interface SupersessionTreeNodeProps {
	/** The part to show, with the link that leads to it and the parts that replace it. */
	node: SupersessionNode;
}

const SupersessionTreeNode: React.FC<SupersessionTreeNodeProps> = ({ node }) => (
	<li className={styles.node} data-testid="supersession-node">
		<Link to={partPath(node.partId)} className={styles.sku} data-testid="supersession-node-sku">
			{node.sku}
		</Link>
		{node.link && (
			<span className={styles.link} data-testid="supersession-node-link">
				{tt('replaces {sku} from {date}, {oldQuantity} old : {newQuantity} new, {type}', 'supersessions.tree', {
					sku: node.link.oldSku,
					date: node.link.startDate,
					oldQuantity: node.link.oldQuantity,
					newQuantity: node.link.newQuantity,
					type:
						node.link.type === 'REPLACEMENT'
							? t('replacement', 'supersessions.type')
							: t('informational', 'supersessions.type')
				})}
			</span>
		)}
		{node.children.length > 0 && (
			<ul className={styles.list}>
				{node.children.map((child) => (
					<SupersessionTreeNode key={child.link.id} node={child} />
				))}
			</ul>
		)}
	</li>
);

SupersessionTreeNode.displayName = 'SupersessionTreeNode';

const MemoizedSupersessionTreeNode = memo(SupersessionTreeNode);

const SupersessionTrees: React.FC = () => {
	const { supersessions } = useStores();

	if (supersessions.error) {
		return (
			<div className={styles.error} role="alert" data-testid="supersessions-error">
				{tt('Could not load supersessions: {message}', 'supersessions.tree', { message: supersessions.error })}
			</div>
		);
	}

	return (
		<div>
			{supersessions.loading && (
				<div className={styles.muted} data-testid="supersessions-loading">
					{t('Loading supersessions…', 'supersessions.tree')}
				</div>
			)}
			{supersessions.isEmpty && (
				<div className={styles.empty} data-testid="supersessions-empty">
					{t('There are no supersessions.', 'supersessions.tree')}
				</div>
			)}
			{supersessions.links.length > 0 && (
				<div className={styles.muted} data-testid="supersessions-total">
					{tt('{count} links in {trees} groups', 'supersessions.tree', {
						count: supersessions.links.length,
						trees: supersessions.trees.length
					})}
				</div>
			)}
			{supersessions.isTruncated && (
				<div className={styles.muted} data-testid="supersessions-truncated">
					{tt('Showing the first {shown} of {total} links.', 'supersessions.tree', {
						shown: supersessions.links.length,
						total: supersessions.totalElements
					})}
				</div>
			)}
			{supersessions.trees.map((root) => (
				<ul key={root.partId} className={styles.tree} data-testid="supersession-tree">
					<MemoizedSupersessionTreeNode node={root} />
				</ul>
			))}
		</div>
	);
};

SupersessionTrees.displayName = 'SupersessionTrees';

export default observer(SupersessionTrees);
