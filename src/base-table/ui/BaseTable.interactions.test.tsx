import { type TableColumnDef } from "@ryuzaki13/react-foundation-lib/table";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "../../button";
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
	it("перестановка колонок не добавляет кнопку в заголовок и сохраняет его действие с клавиатуры", async () => {
		const user = userEvent.setup();
		const onHeaderAction = vi.fn();
		const onColumnOrderChange = vi.fn();
		const columns: TableColumnDef<DemoRow>[] = [
			{
				id: "label",
				accessorKey: "label",
				header: () => (
					<Button data-action="sort-table-column" onClick={onHeaderAction}>
						Заявка
					</Button>
				)
			},
			{ id: "amount", header: "Сумма", accessorKey: "amount" }
		];

		render(<Table data={demoRows} columns={columns} enableColumnReordering onColumnOrderChange={onColumnOrderChange} />);
		const table = screen.getByRole("table");
		const label = table.querySelector<HTMLElement>('th[data-column-id="label"]');
		const amount = table.querySelector<HTMLElement>('th[data-column-id="amount"]');
		const action = label?.querySelector<HTMLButtonElement>('[data-action="sort-table-column"]');

		if (!label || !amount || !action) throw new Error("Для проверки нужны заголовки и пользовательская кнопка сортировки.");

		expect(within(label).getAllByRole("button")).toEqual([action]);
		expect(within(amount).queryByRole("button")).toBeNull();

		await user.click(action);
		await user.keyboard("{Enter} ");

		expect(onHeaderAction).toHaveBeenCalledTimes(3);
		expect(onColumnOrderChange).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(action);
	});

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
