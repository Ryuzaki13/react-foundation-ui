import { StrictMode } from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { type TreeTableProps } from "./model/treeTableTypes";
import { TreeTable } from "./TreeTable";
import {
	expansionColumns as columns,
	expansionHierarchy as hierarchy,
	expansionRows as initialRows,
	TreeTableExpansionFeedback,
	type ExpansionRow
} from "./TreeTableExpansionFeedback.fixture.test";

describe("TreeTable: раскрытие при обновлении снимка", () => {
	it.each([{ expandFirstLevel: true }, { defaultExpandedRowIds: ["root"] }] satisfies Partial<TreeTableProps<ExpansionRow>>[])(
		"отдаёт начальное раскрытие уже при SSR (%j)",
		(options) => {
			const html = renderToStaticMarkup(<TreeTable data={initialRows} columns={columns} hierarchy={hierarchy} {...options} />);
			const container = document.createElement("div");
			container.innerHTML = html;

			expect(container.querySelector('[data-tree-row-id="child"]')?.textContent).toBe("Исходное значение");
			expect(container.querySelector('[data-ui="tree-table-expander"]')?.getAttribute("aria-expanded")).toBe("true");
		}
	);

	it("сохраняет раскрытый узел при замене объектов с теми же IDs и показывает обновлённого потомка", () => {
		const onExpandedRowIdsChange = vi.fn<(ids: string[]) => void>();
		const view = render(
			<TreeTable data={initialRows} columns={columns} hierarchy={hierarchy} onExpandedRowIdsChange={onExpandedRowIdsChange} />
		);

		fireEvent.click(screen.getByRole("button", { expanded: false }));

		expect(view.container.querySelector('[data-tree-row-id="child"]')).not.toBeNull();

		view.rerender(
			<TreeTable
				data={initialRows.map((row) => ({ ...row, value: `${row.value}: обновлено` }))}
				columns={columns}
				hierarchy={{ ...hierarchy }}
				onExpandedRowIdsChange={onExpandedRowIdsChange}
			/>
		);

		expect(view.container.querySelector('[data-tree-row-id="child"]')?.textContent).toBe("Исходное значение: обновлено");
		expect(onExpandedRowIdsChange.mock.calls).toEqual([[[]], [["root"]]]);
	});

	it("удаляет раскрытие исчезнувшего узла и не восстанавливает его при последующем возвращении", () => {
		const onExpandedRowIdsChange = vi.fn<(ids: string[]) => void>();
		const view = render(
			<TreeTable data={initialRows} columns={columns} hierarchy={hierarchy} onExpandedRowIdsChange={onExpandedRowIdsChange} />
		);

		fireEvent.click(screen.getByRole("button", { expanded: false }));

		const other: ExpansionRow = { id: "other", parentId: null, value: "Другой узел" };
		view.rerender(<TreeTable data={[other]} columns={columns} hierarchy={hierarchy} onExpandedRowIdsChange={onExpandedRowIdsChange} />);

		expect(onExpandedRowIdsChange).toHaveBeenLastCalledWith([]);

		view.rerender(
			<TreeTable
				data={[...initialRows, other]}
				columns={columns}
				hierarchy={hierarchy}
				onExpandedRowIdsChange={onExpandedRowIdsChange}
			/>
		);

		expect(view.container.querySelector('[data-tree-row-id="child"]')).toBeNull();
	});

	it("применяет стартовое раскрытие после загрузки, но сохраняет последующее сворачивание пользователя", () => {
		const view = render(<TreeTable data={[]} columns={columns} hierarchy={hierarchy} expandFirstLevel />);

		view.rerender(<TreeTable data={initialRows} columns={columns} hierarchy={hierarchy} expandFirstLevel />);

		expect(view.container.querySelector('[data-tree-row-id="child"]')).not.toBeNull();

		fireEvent.click(screen.getByRole("button", { expanded: true }));
		view.rerender(<TreeTable data={initialRows.map((row) => ({ ...row }))} columns={columns} hierarchy={hierarchy} expandFirstLevel />);

		expect(view.container.querySelector('[data-tree-row-id="child"]')).toBeNull();
	});

	it("повторно применяет стартовое раскрытие после пустого снимка", () => {
		const view = render(<TreeTable data={initialRows} columns={columns} hierarchy={hierarchy} expandFirstLevel />);

		fireEvent.click(screen.getByRole("button", { expanded: true }));
		view.rerender(<TreeTable data={[]} columns={columns} hierarchy={hierarchy} expandFirstLevel />);
		view.rerender(<TreeTable data={initialRows} columns={columns} hierarchy={hierarchy} expandFirstLevel />);

		expect(view.container.querySelector('[data-tree-row-id="child"]')).not.toBeNull();
	});

	it("не публикует промежуточное свёрнутое состояние и повторные уведомления в StrictMode", () => {
		const onExpandedRowIdsChange = vi.fn<(ids: string[]) => void>();

		render(
			<StrictMode>
				<TreeTable
					data={initialRows}
					columns={columns}
					hierarchy={hierarchy}
					expandFirstLevel
					onExpandedRowIdsChange={onExpandedRowIdsChange}
				/>
			</StrictMode>
		);

		expect(screen.getByRole("button", { expanded: true })).toBeDefined();
		expect(onExpandedRowIdsChange.mock.calls).toEqual([[["root"]]]);
	});

	it("не образует feedback loop при сохранении раскрытия в родительском state и inline hierarchy", () => {
		const onExpansionChange = vi.fn<(ids: string[]) => void>();

		render(<TreeTableExpansionFeedback onExpansionChange={onExpansionChange} />);

		expect(screen.getByRole("status").textContent).toBe("root");
		expect(onExpansionChange.mock.calls).toEqual([[["root"]]]);
	});

	it("разделяет раскрытие ветки и активацию исходной строки", () => {
		const onRowClick = vi.fn<(row: ExpansionRow) => void>();
		const onRowSelectionChange = vi.fn<(rows: ExpansionRow[]) => void>();
		const view = render(
			<TreeTable
				data={initialRows}
				columns={columns}
				hierarchy={hierarchy}
				selectionMode="single"
				onRowClick={onRowClick}
				onRowSelectionChange={onRowSelectionChange}
			/>
		);
		const expander = screen.getByRole("button", { expanded: false });

		fireEvent.click(expander);

		expect(expander.getAttribute("aria-expanded")).toBe("true");
		expect(view.container.querySelector('[data-tree-row-id="child"]')).not.toBeNull();
		expect(onRowClick).not.toHaveBeenCalled();
		expect(onRowSelectionChange.mock.calls).toEqual([[[]]]);

		const rootContent = view.container.querySelector('[data-tree-row-id="root"]');

		if (!rootContent) throw new Error("Для активации нужна исходная корневая строка.");

		fireEvent.click(rootContent);

		expect(onRowClick).toHaveBeenCalledExactlyOnceWith(initialRows[0]);
		expect(onRowClick.mock.calls[0]?.[0]).toBe(initialRows[0]);
		expect(onRowSelectionChange).toHaveBeenLastCalledWith([initialRows[0]]);
	});
});
