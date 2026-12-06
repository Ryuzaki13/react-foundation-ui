import { type StoryArgsUpdater } from "../../development/storybook/createControlledStoryRender";
import { type TableProps } from "../model/tableTypes";
import { Table } from "../Table";

type TableStoryCanvasProps<TData extends object> = {
	readonly args: TableProps<TData>;
	readonly updateArgs: StoryArgsUpdater<TableProps<TData>>;
};

/** Отражает изменения таблицы в Controls во всех управляемых примерах. */
export function TableStoryCanvas<TData extends object>({ args, updateArgs }: TableStoryCanvasProps<TData>) {
	return (
		<Table
			{...args}
			onColumnVisibilityChange={(state) => {
				args.onColumnVisibilityChange?.(state);
				updateArgs({ columnVisibility: state });
			}}
			onColumnOrderChange={(state) => {
				args.onColumnOrderChange?.(state);
				updateArgs({ columnOrder: state });
			}}
			onColumnSizingChange={(state) => {
				args.onColumnSizingChange?.(state);
				updateArgs({ columnSizing: state });
			}}
			onColumnPinningChange={(state) => {
				args.onColumnPinningChange?.(state);
				updateArgs({ columnPinning: state });
			}}
			onRowSelectionChange={(rows) => {
				args.onRowSelectionChange?.(rows);

				const data = args.data ?? [];
				const selectedRowIds = rows.map((row) => {
					const index = data.indexOf(row);
					return args.getRowId?.(row, index) ?? String(index);
				});

				updateArgs({ selectedRowIds });
			}}
		/>
	);
}
