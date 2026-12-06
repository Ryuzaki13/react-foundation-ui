import { render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BaseTableHarness } from "./BaseTable.fixture.test";

describe("BaseTable", () => {
	it("связывает caption с доступным именем таблицы уже при SSR", () => {
		const title = "Распределение заявок";
		const html = renderToStaticMarkup(<BaseTableHarness title={title} />);
		const container = document.createElement("div");
		container.innerHTML = html;

		const table = within(container).getByRole("table", { name: title });

		expect(table.querySelector("caption")?.textContent).toBe(title);
	});

	it("переключает строки состояния и сохраняет данные при фоновом обновлении", () => {
		const view = render(<BaseTableHarness data={[]} isLoading />);
		let table = within(screen.getByRole("table"));

		expect(table.getByRole("cell", { name: "Загрузка..." }).getAttribute("colspan")).toBe("2");
		expect(table.queryByRole("cell", { name: "Нет данных" })).toBeNull();

		view.rerender(<BaseTableHarness data={[]} />);
		table = within(screen.getByRole("table"));

		expect(table.getByRole("cell", { name: "Нет данных" }).getAttribute("colspan")).toBe("2");
		expect(table.queryByRole("cell", { name: "Загрузка..." })).toBeNull();

		view.rerender(<BaseTableHarness data={[]} isFetching />);
		table = within(screen.getByRole("table"));

		expect(table.getByRole("cell", { name: "Загрузка..." }).getAttribute("colspan")).toBe("2");
		expect(table.queryByRole("cell", { name: "Нет данных" })).toBeNull();

		view.rerender(<BaseTableHarness isFetching columnVisibility={{ division: false }} />);
		table = within(screen.getByRole("table"));

		expect(table.getByRole("cell", { name: "Загрузка..." }).getAttribute("colspan")).toBe("1");
		expect(table.getByRole("cell", { name: "Новая" })).toBeDefined();
		expect(table.getByRole("cell", { name: "В работе" })).toBeDefined();
		expect(table.queryByRole("cell", { name: "Нет данных" })).toBeNull();

		view.rerender(<BaseTableHarness columnVisibility={{ division: false }} />);
		table = within(screen.getByRole("table"));

		expect(table.queryByRole("cell", { name: "Загрузка..." })).toBeNull();
		expect(table.getByRole("cell", { name: "Новая" })).toBeDefined();
		expect(table.getByRole("cell", { name: "В работе" })).toBeDefined();
	});

	it.each([false, true])("сохраняет ячейку состояния при скрытых колонках (isLoading=%s)", (isLoading) => {
		const view = render(<BaseTableHarness data={[]} isLoading={isLoading} columnVisibility={{ status: false }} />);
		let table = within(screen.getByRole("table"));
		const message = isLoading ? "Загрузка..." : "Нет данных";

		expect(table.getByRole("cell", { name: message }).getAttribute("colspan")).toBe("1");

		view.rerender(<BaseTableHarness data={[]} isLoading={isLoading} columnVisibility={{ division: false, status: false }} />);
		table = within(screen.getByRole("table"));

		expect(table.getByRole("cell", { name: message }).getAttribute("colspan")).toBe("1");
	});

	it("оставляет td на месте, но скрывает контент дубликата и визуально склеивает ячейки", () => {
		const html = renderToStaticMarkup(<BaseTableHarness />);

		expect(html).not.toContain("rowSpan=");
		expect(html.match(/<td/g)?.length).toBe(4);
		expect(html).toContain("bodyCellMergedWithNext");
		expect(html.match(/ДВД/g)?.length).toBe(1);
		expect(html).toContain("Новая");
		expect(html).toContain("В работе");
	});
});
