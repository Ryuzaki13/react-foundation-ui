import { type TableColumnDef } from "@ryuzaki13/react-foundation-lib/table";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createTableRowDragEndEvent } from "./tableRowDrag.fixture.test";
import { useTableRuntime } from "./useTableRuntime";

type DemoRow = {
	readonly id: string;
	readonly value: string;
};

const rows: readonly DemoRow[] = Object.freeze([
	{ id: "row-a", value: "Первая" },
	{ id: "row-b", value: "Вторая" },
	{ id: "row-c", value: "Третья" }
]);
const columns: readonly TableColumnDef<DemoRow>[] = Object.freeze([{ id: "value", accessorKey: "value" }]);

describe("useTableRuntime: перестановка строк", () => {
	it("возвращает исходные строки в новом порядке и использует последний снимок данных", () => {
		const onReorder = vi.fn<(nextRows: readonly DemoRow[]) => void>();
		const { result, rerender } = renderHook(
			({ data }: { readonly data: readonly DemoRow[] }) =>
				useTableRuntime({ data, columns, getRowId: (row) => row.id, rowReordering: { onReorder } }),
			{ initialProps: { data: rows } }
		);
		const event = createTableRowDragEndEvent("row-c", "row-a");

		act(() => result.current.rowReordering?.onDragEnd(event));

		expect(onReorder).toHaveBeenLastCalledWith([rows[2], rows[0], rows[1]]);
		expect(rows.map((row) => row.id)).toEqual(["row-a", "row-b", "row-c"]);
		expect(onReorder.mock.lastCall?.[0]).not.toBe(rows);

		const replacement: DemoRow = { id: "row-d", value: "Новая строка" };
		const latestRows: readonly DemoRow[] = Object.freeze([rows[0], replacement, rows[2]]);
		rerender({ data: latestRows });

		act(() => result.current.rowReordering?.onDragEnd(event));

		expect(onReorder).toHaveBeenLastCalledWith([rows[2], rows[0], replacement]);
	});

	it("не переставляет строки в disabled-режиме и включает действие после его снятия", () => {
		const onReorder = vi.fn<(nextRows: readonly DemoRow[]) => void>();
		const { result, rerender } = renderHook(
			({ disabled }) => useTableRuntime({ data: rows, columns, getRowId: (row) => row.id, rowReordering: { disabled, onReorder } }),
			{ initialProps: { disabled: true } }
		);
		const event = createTableRowDragEndEvent("row-c", "row-a");

		act(() => result.current.rowReordering?.onDragEnd(event));

		expect(onReorder).not.toHaveBeenCalled();

		rerender({ disabled: false });
		act(() => result.current.rowReordering?.onDragEnd(event));

		expect(onReorder).toHaveBeenCalledExactlyOnceWith([rows[2], rows[0], rows[1]]);
	});
});
