import { type TableColumnDef } from "@ryuzaki13/react-foundation-lib/table";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TreeTable } from "../../tree-table";

import { installTableIntersectionObserver } from "./installTableIntersectionObserver.fixture.test";
import { TableReachEndHarness } from "./TableReachEnd.fixture.test";

afterEach(() => vi.unstubAllGlobals());

describe.each(["table", "tree"] as const)("достижение конца %s", (kind) => {
	it("не переподписывается при смене callback и вызывает актуальный callback при новом пересечении", () => {
		const observer = installTableIntersectionObserver();
		const firstCallback = vi.fn();
		const view = render(<TableReachEndHarness kind={kind} onReachEnd={firstCallback} />);

		act(() => observer.emit(true));
		expect(firstCallback).toHaveBeenCalledTimes(1);

		const nextCallback = vi.fn();
		view.rerender(<TableReachEndHarness kind={kind} onReachEnd={nextCallback} />);

		expect(observer.instances).toHaveLength(1);
		act(() => observer.emit(true));
		expect(nextCallback).not.toHaveBeenCalled();

		act(() => {
			observer.emit(false);
			observer.emit(true);
		});

		expect(nextCallback).toHaveBeenCalledTimes(1);
		expect(firstCallback).toHaveBeenCalledTimes(1);

		view.rerender(
			<TableReachEndHarness
				kind={kind}
				data={[
					{ id: "row-2", value: "Вторая строка" },
					{ id: "row-1", value: "Первая строка" }
				]}
				onReachEnd={nextCallback}
			/>
		);
		act(() => observer.emit(true));

		expect(observer.instances).toHaveLength(1);
		expect(nextCallback).toHaveBeenCalledTimes(1);

		view.unmount();
		expect(observer.instances.every((instance) => instance.targets.size === 0)).toBe(true);
	});

	it("ждёт завершения запроса и не повторяет запрос без новых строк, пока конец остаётся видимым", () => {
		const observer = installTableIntersectionObserver();
		const onReachEnd = vi.fn();
		const view = render(<TableReachEndHarness kind={kind} isLoading onReachEnd={onReachEnd} />);

		expect(observer.instances).toHaveLength(0);

		view.rerender(<TableReachEndHarness kind={kind} isFetching onReachEnd={onReachEnd} />);
		expect(observer.instances).toHaveLength(0);

		view.rerender(<TableReachEndHarness kind={kind} onReachEnd={onReachEnd} />);
		act(() => observer.emit(true));
		expect(onReachEnd).toHaveBeenCalledTimes(1);

		view.rerender(<TableReachEndHarness kind={kind} isFetching onReachEnd={onReachEnd} />);
		act(() => observer.emit(true));
		expect(onReachEnd).toHaveBeenCalledTimes(1);

		view.rerender(<TableReachEndHarness kind={kind} onReachEnd={onReachEnd} />);
		act(() => observer.emit(true));
		expect(onReachEnd).toHaveBeenCalledTimes(1);

		view.rerender(
			<TableReachEndHarness
				kind={kind}
				data={[
					{ id: "row-1", value: "Первая строка" },
					{ id: "row-2", value: "Вторая строка" },
					{ id: "row-3", value: "Новая строка" }
				]}
				onReachEnd={onReachEnd}
			/>
		);
		act(() => observer.emit(true));

		expect(onReachEnd).toHaveBeenCalledTimes(2);
	});

	it("разрешает догрузку другого набора того же размера и после очистки источника во время запроса", () => {
		const observer = installTableIntersectionObserver();
		const onReachEnd = vi.fn();
		const view = render(<TableReachEndHarness kind={kind} onReachEnd={onReachEnd} />);

		act(() => observer.emit(true));
		expect(onReachEnd).toHaveBeenCalledTimes(1);

		const replacement = [
			{ id: "other-1", value: "Другая первая строка" },
			{ id: "other-2", value: "Другая вторая строка" }
		];
		view.rerender(<TableReachEndHarness kind={kind} data={replacement} onReachEnd={onReachEnd} />);
		act(() => observer.emit(true));
		expect(onReachEnd).toHaveBeenCalledTimes(2);

		view.rerender(<TableReachEndHarness kind={kind} data={[]} isFetching onReachEnd={onReachEnd} />);
		view.rerender(<TableReachEndHarness kind={kind} data={replacement} onReachEnd={onReachEnd} />);
		act(() => observer.emit(true));

		expect(onReachEnd).toHaveBeenCalledTimes(3);
	});
});

it("учитывает догрузку скрытых потомков, а раскрытие дерева не считает новой страницей", () => {
	type Row = { readonly id: string; readonly parentId: string | null; readonly value: string };

	const observer = installTableIntersectionObserver();
	const onReachEnd = vi.fn();
	const root: Row = { id: "root", parentId: null, value: "Родитель" };
	const child: Row = { id: "child", parentId: "root", value: "Загруженный потомок" };
	const columns: readonly TableColumnDef<Row>[] = [{ id: "value", accessorKey: "value", header: "Значение" }];
	const hierarchy = { getRowId: (row: Row) => row.id, getParentRowId: (row: Row) => row.parentId };
	const view = render(<TreeTable data={[root]} columns={columns} hierarchy={hierarchy} onReachEnd={onReachEnd} />);

	act(() => observer.emit(true));
	expect(onReachEnd).toHaveBeenCalledTimes(1);

	view.rerender(<TreeTable data={[root, child]} columns={columns} hierarchy={hierarchy} onReachEnd={onReachEnd} />);
	expect(screen.queryByRole("cell", { name: "Загруженный потомок" })).toBeNull();

	act(() => observer.emit(true));
	expect(onReachEnd).toHaveBeenCalledTimes(2);

	const subscriptions = observer.instances.length;
	fireEvent.click(screen.getByRole("button", { expanded: false }));

	expect(screen.getByRole("cell", { name: "Загруженный потомок" })).toBeDefined();
	expect(observer.instances).toHaveLength(subscriptions);
	act(() => observer.emit(true));
	expect(onReachEnd).toHaveBeenCalledTimes(2);
});

it("различает снимки с позиционными ID, сохраняя источник при новом массиве прежних объектов", () => {
	const observer = installTableIntersectionObserver();
	const onReachEnd = vi.fn();
	const rows = [
		{ id: "a", value: "Первая строка" },
		{ id: "b", value: "Вторая строка" }
	];
	const view = render(<TableReachEndHarness kind="table" positionalIds data={rows} onReachEnd={onReachEnd} />);

	act(() => observer.emit(true));
	expect(onReachEnd).toHaveBeenCalledTimes(1);

	view.rerender(<TableReachEndHarness kind="table" positionalIds data={[...rows]} onReachEnd={onReachEnd} />);
	act(() => observer.emit(true));
	expect(onReachEnd).toHaveBeenCalledTimes(1);

	view.rerender(<TableReachEndHarness kind="table" positionalIds data={rows.map((row) => ({ ...row }))} onReachEnd={onReachEnd} />);
	act(() => observer.emit(true));

	expect(screen.getByRole("cell", { name: "Первая строка" })).toBeDefined();
	expect(onReachEnd).toHaveBeenCalledTimes(2);
});

it("различает кратность одинаковых объектов при позиционных ID", () => {
	const observer = installTableIntersectionObserver();
	const onReachEnd = vi.fn();
	const first = { id: "a", value: "Первый объект" };
	const second = { id: "b", value: "Второй объект" };
	const view = render(<TableReachEndHarness kind="table" positionalIds data={[first, first, second]} onReachEnd={onReachEnd} />);

	act(() => observer.emit(true));
	expect(onReachEnd).toHaveBeenCalledTimes(1);

	view.rerender(<TableReachEndHarness kind="table" positionalIds data={[first, second, second]} onReachEnd={onReachEnd} />);
	act(() => observer.emit(true));

	expect(screen.getAllByRole("cell", { name: "Второй объект" })).toHaveLength(2);
	expect(onReachEnd).toHaveBeenCalledTimes(2);
});
