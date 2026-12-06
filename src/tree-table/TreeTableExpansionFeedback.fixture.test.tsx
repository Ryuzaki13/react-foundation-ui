import { useRef, useState } from "react";

import { type TableColumnDef } from "@ryuzaki13/react-foundation-lib/table";

import { type TreeTableProps } from "./model/treeTableTypes";
import { TreeTable } from "./TreeTable";

export type ExpansionRow = {
	readonly id: string;
	readonly parentId: string | null;
	readonly value: string;
};

export const expansionHierarchy: TreeTableProps<ExpansionRow>["hierarchy"] = {
	getRowId: (row) => row.id,
	getParentRowId: (row) => row.parentId
};

export const expansionColumns: readonly TableColumnDef<ExpansionRow>[] = [
	{ id: "value", header: "Значение", cell: ({ row }) => <span data-tree-row-id={row.original.id}>{row.original.value}</span> }
];

export const expansionRows: readonly ExpansionRow[] = [
	{ id: "root", parentId: null, value: "Исходный снимок" },
	{ id: "child", parentId: "root", value: "Исходное значение" }
];

const MAX_FEEDBACK_NOTIFICATIONS = 8;

type TreeTableExpansionFeedbackProps = {
	readonly onExpansionChange: (ids: string[]) => void;
};

/** Воспроизводит потребителя, сохраняющего уведомление в state и пересоздающего hierarchy при рендере. */
export function TreeTableExpansionFeedback({ onExpansionChange }: TreeTableExpansionFeedbackProps) {
	const [expandedRowIds, setExpandedRowIds] = useState<readonly string[]>([]);
	const notificationCount = useRef(0);

	return (
		<>
			<output>{expandedRowIds.join(",")}</output>
			<TreeTable
				data={expansionRows}
				columns={expansionColumns}
				hierarchy={{ getRowId: (row) => row.id, getParentRowId: (row) => row.parentId }}
				expandFirstLevel
				onExpandedRowIdsChange={(ids) => {
					onExpansionChange(ids);
					notificationCount.current += 1;

					// Ограничитель завершает неисправный feedback loop, чтобы assertion показал лишние уведомления.
					if (notificationCount.current < MAX_FEEDBACK_NOTIFICATIONS) {
						setExpandedRowIds(ids);
					}
				}}
			/>
		</>
	);
}
