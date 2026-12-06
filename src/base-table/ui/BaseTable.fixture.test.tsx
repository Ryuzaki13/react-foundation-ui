import { foundationTableFeatures, type TableColumnDef, type TableColumnVisibilityState } from "@ryuzaki13/react-foundation-lib/table";
import { useTable } from "@tanstack/react-table";

import { type BaseTableProps } from "../model/baseTableTypes";

import { BaseTable } from "./BaseTable";

type DemoRow = {
	id: string;
	division: string;
	status: string;
};

type BaseTableHarnessProps = Pick<BaseTableProps<DemoRow>, "title" | "isLoading" | "isFetching"> & {
	readonly data?: DemoRow[];
	readonly columnVisibility?: TableColumnVisibilityState;
};

const demoRows: DemoRow[] = [
	{ id: "1", division: "ДВД", status: "Новая" },
	{ id: "2", division: "ДВД", status: "В работе" }
];

const columns: TableColumnDef<DemoRow>[] = [
	{
		id: "division",
		accessorKey: "division",
		header: "Дивизион"
	},
	{
		id: "status",
		accessorKey: "status",
		header: "Статус"
	}
];

/** Собирает реальную модель TanStack для проверки состояний таблицы и видимости колонок. */
export function BaseTableHarness({ data = demoRows, columnVisibility, ...props }: BaseTableHarnessProps) {
	const table = useTable({
		features: foundationTableFeatures,
		data,
		columns,
		state: { columnVisibility }
	});

	return (
		<BaseTable
			{...props}
			table={table}
			columnState={table.state}
			getCellLayout={({ cell, row }) => {
				if (cell.column.id !== "division") {
					return undefined;
				}

				if (row.id === "0") {
					return { mergeWithNext: true };
				}

				if (row.id === "1") {
					return { hideContent: true };
				}

				return undefined;
			}}
		/>
	);
}
