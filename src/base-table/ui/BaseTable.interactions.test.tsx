import { type TableColumnDef } from "@ryuzaki13/react-foundation-lib/table";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Table } from "../../table";

type DemoRow = {
	readonly id: string;
	readonly label: string;
	readonly amount: number;
};

const demoRows: readonly DemoRow[] = [
	{ id: "request-1", label: "Первая заявка", amount: 100 },
	{ id: "request-2", label: "Вторая заявка", amount: 200 }
];

describe("взаимодействия BaseTable через Table", () => {
	it("не предлагает resize группы и сбрасывает размер только выбранной leaf-колонки", () => {
		const columns: TableColumnDef<DemoRow>[] = [
			{
				id: "metrics",
				header: "Показатели",
				columns: [
					{ id: "label", header: "Заявка", accessorKey: "label", meta: { width: "120px" } },
					{ id: "amount", header: "Сумма", accessorKey: "amount", meta: { width: "80px" } }
				]
			}
		];
		const onColumnSizingChange = vi.fn();

		render(
			<Table
				data={demoRows}
				columns={columns}
				defaultColumnSizing={{ label: 150, amount: 100 }}
				enableColumnResizing
				onColumnSizingChange={onColumnSizingChange}
			/>
		);
		const table = screen.getByRole("table");
		const group = table.querySelector<HTMLElement>('th[data-column-id="metrics"]');
		const amount = table.querySelector<HTMLElement>('th[data-column-id="amount"]');

		if (!group || !amount) throw new Error("Для проверки нужны заголовки группы и leaf-колонки.");

		expect(within(group).queryByRole("separator")).toBeNull();

		fireEvent.keyDown(within(amount).getByRole("separator"), { key: "Home" });

		expect(onColumnSizingChange).toHaveBeenLastCalledWith({ label: 150 });
		expect(Array.from(screen.getByRole("table").querySelectorAll("col"), (column) => column.style.width)).toEqual(["150px", "80px"]);
	});

	it("активирует нужную строку мышью и клавиатурой, сохраняя самостоятельное действие вложенной кнопки", () => {
		const onActivateRow = vi.fn<(row: DemoRow) => void>();
		const onNestedAction = vi.fn<(row: DemoRow) => void>();
		const columns: TableColumnDef<DemoRow>[] = [
			{ id: "id", header: "Номер заявки", accessorKey: "id" },
			{
				id: "action",
				header: "Действие",
				cell: ({ row }) => (
					<button type="button" onClick={() => onNestedAction(row.original)}>
						Обработать заявку
					</button>
				)
			}
		];

		render(<Table data={demoRows} columns={columns} getRowId={(row) => row.id} selectionMode="single" onRowClick={onActivateRow} />);
		const cell = screen.getByRole("cell", { name: demoRows[1].id });
		const row = cell.closest("tr");

		if (!row) throw new Error("Проверяемая заявка должна принадлежать строке таблицы.");

		fireEvent.click(cell);
		fireEvent.keyDown(row, { key: "Enter" });
		fireEvent.keyDown(row, { key: " " });

		expect(onActivateRow.mock.calls).toEqual([[demoRows[1]], [demoRows[1]], [demoRows[1]]]);
		expect(row.getAttribute("aria-selected")).toBe("true");

		const action = within(row).getByRole("button");
		fireEvent.keyDown(action, { key: "Enter" });
		fireEvent.keyDown(action, { key: " " });
		fireEvent.click(action);

		expect(onNestedAction).toHaveBeenCalledExactlyOnceWith(demoRows[1]);
		expect(onActivateRow).toHaveBeenCalledTimes(3);
	});
});
