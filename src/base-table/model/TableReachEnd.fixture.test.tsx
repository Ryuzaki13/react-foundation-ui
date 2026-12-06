import { type TableColumnDef } from "@ryuzaki13/react-foundation-lib/table";

import { Table } from "../../table";
import { TreeTable } from "../../tree-table";

type ReachEndRow = {
	readonly id: string;
	readonly value: string;
};

type TableReachEndHarnessProps = {
	readonly kind: "table" | "tree";
	readonly positionalIds?: boolean;
	readonly data?: readonly ReachEndRow[];
	readonly isLoading?: boolean;
	readonly isFetching?: boolean;
	readonly onReachEnd: () => void;
};

const columns: readonly TableColumnDef<ReachEndRow>[] = [{ id: "value", header: "Значение", accessorKey: "value" }];
const rows: readonly ReachEndRow[] = [
	{ id: "row-1", value: "Первая строка" },
	{ id: "row-2", value: "Вторая строка" }
];
const hierarchy = { getRowId: (row: ReachEndRow) => row.id, getParentRowId: () => null };

/** Проверяет общий browser lifecycle в настоящих адаптерах, не подменяя их UI или модели. */
export function TableReachEndHarness({ kind, positionalIds, data = rows, ...props }: TableReachEndHarnessProps) {
	return kind === "tree" ? (
		<TreeTable {...props} data={data} columns={columns} hierarchy={hierarchy} />
	) : (
		<Table {...props} data={data} columns={columns} getRowId={positionalIds ? undefined : hierarchy.getRowId} />
	);
}
