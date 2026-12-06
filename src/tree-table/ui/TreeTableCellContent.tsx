import { resolveTableLength } from "@ryuzaki13/react-foundation-lib/table";
import { type TreeTableRowNode } from "@ryuzaki13/react-foundation-lib/tree-table";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";

import { BaseTableFormattedCellContent, type BaseTableCellRenderArgs, type TableFormattingSnapshot } from "../../base-table";
import { Button } from "../../button";
import { FlexContainer } from "../../flex";
import { UI_APPEARANCE_GHOST } from "../../uiSchemeConstants";
import { type TreeTableProps } from "../model/treeTableTypes";
import styles from "../TreeTable.module.scss";

type TreeTableCellContentProps<TData extends object> = {
	readonly args: BaseTableCellRenderArgs<TreeTableRowNode<TData>>;
	readonly formatting: TableFormattingSnapshot;
	readonly originalRow: TData;
	readonly treeColumnId: string | undefined;
	readonly indentSize: string | number;
	readonly renderCellContent?: TreeTableProps<TData>["renderCellContent"];
};

/** Добавляет дерево поверх общего форматирования, сохраняя custom slot вне expander и отступов. */
export function TreeTableCellContent<TData extends object>({
	args,
	formatting,
	originalRow,
	treeColumnId,
	indentSize,
	renderCellContent
}: TreeTableCellContentProps<TData>) {
	const content = (
		<BaseTableFormattedCellContent
			args={args}
			formatting={formatting}
			rowData={originalRow}
			rowKind="tree"
			renderCellContent={renderCellContent}
		/>
	);

	if (args.cell.column.id !== treeColumnId) return content;

	const expanded = args.row.getIsExpanded();

	return (
		<FlexContainer
			align="center"
			gap="xs"
			className={styles.treeCell}
			style={{ paddingInlineStart: `calc(${args.row.depth} * ${resolveTableLength(indentSize) ?? "0em"})` }}>
			{args.row.getCanExpand() ? (
				<Button
					appearance={UI_APPEARANCE_GHOST}
					className={styles.expanderButton}
					icon={expanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
					aria-label={expanded ? "Свернуть строку" : "Развернуть строку"}
					aria-expanded={expanded}
					data-tree-table-interactive="true"
					data-ui="tree-table-expander"
					data-action={expanded ? "collapse-tree-table-row" : "expand-tree-table-row"}
					onClick={(event) => {
						event.stopPropagation();
						args.row.toggleExpanded();
					}}
				/>
			) : (
				<span className={styles.expanderSpacer} aria-hidden="true" />
			)}

			<div className={styles.treeCellContent}>{content}</div>
		</FlexContainer>
	);
}
