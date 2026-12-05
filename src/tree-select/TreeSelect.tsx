import { useMemo } from "react";

import { UiBaseProps } from "../types";

import { createTreeNodeIndex, treeSelectValueToId } from "./model/treeUtils";
import { TreePickerBase } from "./TreePickerBase";
import { TREE_SELECTION_MODE_SINGLE, TREE_TRIGGER_MODE_SEARCH } from "./treeSelectConstants";
import { TreeSelectNode, TreeSelectValue } from "./types";

export interface TreeSelectProps extends Omit<UiBaseProps<TreeSelectValue | undefined>, "placeholder"> {
	nodes: readonly TreeSelectNode[];
	placeholder?: string;
	query?: string;
	defaultQuery?: string;
	onQuery?: (value: string) => void;
	isLoading?: boolean;
	error?: string;
	/** Ошибка выбранного значения; error сообщает о сбое загрузки дерева в popup. */
	fieldError?: string;
	required?: boolean;
	clearable?: boolean;
	/**
	 * Ключи уровней, узлы которых раскрываются до ручного действия пользователя.
	 * Значения сопоставляются с `TreeSelectNode.codeKey`.
	 */
	defaultExpandedCodeKeys?: readonly string[];
}

function formatTreeNodeSummary(node: TreeSelectNode | undefined) {
	if (!node) {
		return undefined;
	}

	if (node.code && node.code !== node.label) {
		return `${node.label} · ${node.code}`;
	}

	return node.label;
}

export function TreeSelect({
	label,
	labelVisuallyHidden,
	description,
	disabled,
	placeholder = "Выберите значение",
	size,
	nodes,
	value,
	onChange,
	query,
	defaultQuery,
	onQuery,
	isLoading,
	error,
	fieldError,
	required,
	clearable = false,
	defaultExpandedCodeKeys
}: TreeSelectProps) {
	const treeIndex = useMemo(() => createTreeNodeIndex(nodes), [nodes]);
	const selectedId = treeSelectValueToId(value, treeIndex);
	const selectedNode = selectedId ? treeIndex.nodeById.get(selectedId) : undefined;

	return (
		<TreePickerBase
			label={label}
			labelVisuallyHidden={labelVisuallyHidden}
			description={description}
			disabled={disabled}
			placeholder={placeholder}
			size={size}
			nodes={nodes}
			selectedIds={selectedId ? new Set([selectedId]) : new Set()}
			partialIds={new Set()}
			selectionMode={TREE_SELECTION_MODE_SINGLE}
			defaultExpandedCodeKeys={defaultExpandedCodeKeys}
			triggerMode={TREE_TRIGGER_MODE_SEARCH}
			selectedSummaryText={formatTreeNodeSummary(selectedNode)}
			query={query}
			defaultQuery={defaultQuery}
			onQuery={onQuery}
			onNodeActivate={(node) => onChange({ codeKey: node.codeKey, value: node.value })}
			onClearSelection={clearable ? () => onChange(undefined) : undefined}
			isLoading={isLoading}
			error={error}
			fieldError={fieldError}
			required={required}
		/>
	);
}
