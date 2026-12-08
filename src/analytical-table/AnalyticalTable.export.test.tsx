import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AnalyticalTable } from "./AnalyticalTable";
import { testColumns, testSnapshot } from "./test-fixtures/analyticalTableTestData";
import { installAnalyticalGeometry } from "./test-fixtures/installAnalyticalGeometry";
import { type AnalyticalTableExportRequest } from "./types/export";

beforeEach(() => installAnalyticalGeometry());
afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

function exportButton(container: HTMLElement) {
	const button = container.querySelector<HTMLButtonElement>('[data-action="export-analytical-table"]');
	if (!button) throw new Error("Не найдена команда выгрузки");
	return button;
}

const options = { snapshot: testSnapshot, columns: testColumns, initialViewportHeight: 216, rowHeight: 36, overscan: 1 };

describe("новая выгрузка в AnalyticalTable", () => {
	it("передаёт скрытую подпись группы и сохраняет выполняемую команду при новом callback того же scope", async () => {
		let finish: (() => void) | undefined;
		const pending = new Promise<void>((resolve) => {
			finish = resolve;
		});
		const handler = vi.fn<(request: AnalyticalTableExportRequest) => Promise<void>>(() => pending);
		const grouping = [{ id: "unit", keyColumnIds: ["unitId"], displayColumnIds: ["unit"] }];
		const { container, rerender } = render(
			<AnalyticalTable
				{...options}
				exportScopeKey="date-a"
				defaultState={{ grouping }}
				onExportRequest={(request) => handler(request)}
			/>
		);

		fireEvent.click(exportButton(container));
		const request = handler.mock.calls[0]?.[0];
		expect(request?.columns.map((column) => column.id)).toEqual(["unit", "name", "amount", "cost", "margin"]);
		expect(exportButton(container).disabled).toBe(true);
		expect(exportButton(container).textContent).toBe("Выгрузить");

		rerender(
			<AnalyticalTable {...options} exportScopeKey="date-a" defaultState={{ grouping }} onExportRequest={(next) => handler(next)} />
		);
		expect(request?.signal.aborted).toBe(false);
		expect(exportButton(container).disabled).toBe(true);
		fireEvent.click(exportButton(container));
		expect(handler).toHaveBeenCalledOnce();

		await act(async () => {
			finish?.();
			await pending;
		});
		expect(exportButton(container).disabled).toBe(false);
	});

	it("отменяет старый scope, позволяет новую команду и игнорирует поздний отказ прежней", async () => {
		let rejectOld: ((error: Error) => void) | undefined;
		let finishNew: (() => void) | undefined;
		const oldPending = new Promise<void>((_resolve, reject) => {
			rejectOld = reject;
		});
		const newPending = new Promise<void>((resolve) => {
			finishNew = resolve;
		});
		const oldHandler = vi.fn<(request: AnalyticalTableExportRequest) => Promise<void>>(() => oldPending);
		const newHandler = vi.fn<(request: AnalyticalTableExportRequest) => Promise<void>>(() => newPending);
		const { container, rerender, unmount } = render(
			<AnalyticalTable {...options} exportScopeKey="date-a" onExportRequest={oldHandler} />
		);

		fireEvent.click(exportButton(container));
		rerender(<AnalyticalTable {...options} exportScopeKey="date-b" onExportRequest={newHandler} />);
		expect(oldHandler.mock.calls[0]?.[0].signal.aborted).toBe(true);
		expect(exportButton(container).disabled).toBe(false);
		fireEvent.click(exportButton(container));
		expect(newHandler).toHaveBeenCalledOnce();

		await act(async () => {
			rejectOld?.(new Error("Поздняя ошибка прежней даты"));
			await oldPending.catch(() => undefined);
		});
		expect(exportButton(container).disabled).toBe(true);
		expect(screen.queryByRole("alert")).toBeNull();
		expect(newHandler.mock.calls[0]?.[0].signal.aborted).toBe(false);

		unmount();
		expect(newHandler.mock.calls[0]?.[0].signal.aborted).toBe(true);
		await act(async () => {
			finishNew?.();
			await newPending;
		});
	});

	it("показывает ошибку handler, разрешает повтор и не возвращает прежнюю ошибку после A → B → A", async () => {
		const handler = vi.fn().mockRejectedValueOnce(new Error("Не удалось загрузить свежие данные")).mockResolvedValue(undefined);
		const { container, rerender } = render(<AnalyticalTable {...options} exportScopeKey="date-a" onExportRequest={handler} />);
		fireEvent.click(exportButton(container));
		expect((await screen.findByRole("alert")).textContent).toBe("Не удалось загрузить свежие данные");
		expect(exportButton(container).disabled).toBe(false);

		rerender(<AnalyticalTable {...options} exportScopeKey="date-b" onExportRequest={handler} />);
		rerender(<AnalyticalTable {...options} exportScopeKey="date-a" onExportRequest={handler} />);
		expect(screen.queryByRole("alert")).toBeNull();
		fireEvent.click(exportButton(container));
		await waitFor(() => expect(exportButton(container).disabled).toBe(false));
		expect(handler).toHaveBeenCalledTimes(2);
		expect(screen.queryByRole("alert")).toBeNull();
	});
});
