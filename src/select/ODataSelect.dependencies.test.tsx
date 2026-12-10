// @vitest-environment jsdom

import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ODataMultiSelect } from "../multi-select/ui/ODataMultiSelect";

import { ODataSelect } from "./ODataSelect";
import { createDependencyQueryClient, DEPENDENCY_ODATA } from "./test-fixtures/odataDependencyCollection";

type ControlKind = "select" | "multi-select";
type Dependencies = Record<string, string[]>;
type ControlOptions = { client?: QueryClient; maxVisibleItems?: number; selectedValue?: string };

const clients: QueryClient[] = [];
const scrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollIntoView");

beforeAll(() => {
	// jsdom не выполняет прокрутку; настоящий listbox всё равно вызывает стандартный DOM API.
	Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: () => undefined });
});

afterAll(() => {
	if (scrollIntoViewDescriptor) {
		Object.defineProperty(HTMLElement.prototype, "scrollIntoView", scrollIntoViewDescriptor);
	} else {
		Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
	}
});

function openOptions() {
	if (screen.getByRole("combobox").getAttribute("aria-expanded") !== "true") {
		fireEvent.click(screen.getByRole("button", { name: "Открыть список" }));
	}
}

function renderControl(kind: ControlKind, codeKey: string, dependencies: Dependencies, options: ControlOptions = {}) {
	const { client = createDependencyQueryClient(), maxVisibleItems = 100, selectedValue } = options;

	clients.push(client);

	const control = (nextDependencies: Dependencies) => (
		<QueryClientProvider client={client}>
			{kind === "select" ? (
				<ODataSelect
					odata={DEPENDENCY_ODATA}
					model={{ codeKey, maxVisibleItems, searchDebounceDelay: 0 }}
					segment={{ placeholder: codeKey, hideCode: true }}
					dependencies={nextDependencies}
					value={selectedValue}
					onChange={vi.fn()}
				/>
			) : (
				<ODataMultiSelect
					odata={DEPENDENCY_ODATA}
					model={{ codeKey, maxVisibleItems, searchDebounceDelay: 0 }}
					segment={{ placeholder: codeKey, hideCode: true }}
					dependencies={nextDependencies}
					value={selectedValue === undefined ? [] : [selectedValue]}
					onChange={vi.fn()}
				/>
			)}
		</QueryClientProvider>
	);
	const view = render(control(dependencies));

	openOptions();

	return (nextDependencies: Dependencies) => {
		view.rerender(control(nextDependencies));

		// Single-select не раскрывает пустой список: после появления совпадений открываем его заново.
		openOptions();
	};
}

function availableCodes(kind: ControlKind): (string | null)[] {
	return screen.queryAllByRole(kind === "select" ? "option" : "row").map((option) => option.textContent);
}

afterEach(() => {
	cleanup();
	clients.splice(0).forEach((client) => client.clear());
});

describe.each<ControlKind>(["select", "multi-select"])("Связанные OData-фильтры: %s", (kind) => {
	it.each([
		{ codeKey: "ZPRODH21", first: ["C", "E", "H"], refined: ["C", "E"] },
		{ codeKey: "ZPRODH31", first: ["D", "F", "I"], refined: ["D", "F"] }
	])("уточняет $codeKey после последовательного выбора АГ0 и АГ1", ({ codeKey, first, refined }) => {
		const updateDependencies = renderControl(kind, codeKey, { ZPRODH01: ["A"] });

		expect(availableCodes(kind)).toEqual(first);

		updateDependencies({ ZPRODH01: ["A"], ZPRODH11: ["B"] });

		expect(availableCodes(kind)).toEqual(refined);
	});

	it("уточняет АГ3 после выбора АГ1 и АГ2 и расширяет список после снятия ограничений", () => {
		const updateDependencies = renderControl(kind, "ZPRODH31", { ZPRODH11: ["B"] });

		expect(availableCodes(kind)).toEqual(["D", "F"]);

		updateDependencies({ ZPRODH11: ["B"], ZPRODH21: ["C"] });

		expect(availableCodes(kind)).toEqual(["D"]);

		updateDependencies({ ZPRODH11: ["B"] });

		expect(availableCodes(kind)).toEqual(["D", "F"]);

		updateDependencies({});

		expect(availableCodes(kind)).toEqual(["D", "F", "I", "M"]);
	});

	it("объединяет значения одного поля и пересекает поля, игнорируя собственный и неизвестный ключи", () => {
		renderControl(kind, "ZPRODH31", {
			ZPRODH01: ["A"],
			ZPRODH11: ["B", "G"],
			ZPRODH21: ["C", "H"],
			ZPRODH31: ["M"],
			UNKNOWN: ["неизвестно"]
		});

		expect(availableCodes(kind)).toEqual(["D", "I"]);
	});

	it("применяет зависимости до ограничения количества доступных значений", () => {
		renderControl(kind, "ZPRODH31", { ZPRODH01: ["J"] }, { maxVisibleItems: 1 });

		expect(availableCodes(kind)).toEqual(["M"]);
	});

	it("сочетает поиск с ограничениями всех выбранных полей", async () => {
		renderControl(kind, "ZPRODH31", { ZPRODH01: ["A"], ZPRODH11: ["B"] });

		fireEvent.change(screen.getByRole("combobox"), { target: { value: "F" } });

		await waitFor(() => expect(availableCodes(kind)).toEqual(["F"]));

		// I существует в справочнике и соответствует АГ0, но исключается выбранным АГ1.
		fireEvent.change(screen.getByRole("combobox"), { target: { value: "I" } });

		await waitFor(() => expect(availableCodes(kind)).toEqual([]));
	});

	it("сохраняет выбранное значение вне ограничений и не дублирует его после снятия фильтров", () => {
		const updateDependencies = renderControl(kind, "ZPRODH31", { ZPRODH01: ["A"], ZPRODH11: ["B"] }, { selectedValue: "I" });

		expect(availableCodes(kind)).toEqual(["I", "D", "F"]);

		updateDependencies({});

		expect(availableCodes(kind)).toEqual(["I", "D", "F", "M"]);

		if (kind === "multi-select") {
			expect(screen.getByRole("checkbox", { name: "Убрать «I» из выбора" })).toHaveProperty("checked", true);
			expect(screen.getAllByRole("checkbox", { checked: false })).toHaveLength(3);
		} else {
			expect(screen.getByRole("option", { name: "I", selected: true })).toBeDefined();
		}
	});

	it("сохраняет пустое пересечение, даже если отдельные поля связаны с одним кодом в разных строках", () => {
		// Пересечение наборов кодов ошибочно вернуло бы D: совместной строки A + B нет.
		const client = createDependencyQueryClient([
			["A", "G", "C", "D"],
			["J", "B", "E", "D"]
		]);
		const updateDependencies = renderControl(kind, "ZPRODH31", { ZPRODH01: ["A"], ZPRODH11: ["B"] }, { client });

		expect(availableCodes(kind)).toEqual([]);

		updateDependencies({ ZPRODH01: ["A"] });

		expect(availableCodes(kind)).toEqual(["D"]);
	});
});
