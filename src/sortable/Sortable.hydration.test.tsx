import { act } from "react";

import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { Sortable } from "./index";

describe("Sortable: гидратация доступных инструкций", () => {
	it("сохраняет отдельные связи ручек после повторных SSR-запросов и гидратации", async () => {
		const content = (
			<>
				<Sortable.Root>
					<Sortable.Container containerId="columns" items={["theme"]} layout="horizontal">
						<Sortable.Item id="theme">
							<Sortable.Handle as="button">Переместить колонку</Sortable.Handle>
						</Sortable.Item>
					</Sortable.Container>
				</Sortable.Root>
				<Sortable.Root>
					<Sortable.Container containerId="rows" items={["first"]}>
						<Sortable.Item id="first">
							<Sortable.Handle as="button">Переместить строку</Sortable.Handle>
						</Sortable.Item>
					</Sortable.Container>
				</Sortable.Root>
			</>
		);

		// Предыдущие запросы одного SSR-процесса не должны менять идентификаторы
		// инструкции при следующем рендере того же дерева.
		renderToString(content);
		const host = document.createElement("div");
		host.innerHTML = renderToString(content);
		const handles = Array.from(host.querySelectorAll("[data-sortable-handle]"));
		const instructionIds = handles.map((handle) => handle.getAttribute("aria-describedby"));
		expect(handles).toHaveLength(2);
		expect(instructionIds.every((id) => typeof id === "string" && id.length > 0)).toBe(true);
		expect(new Set(instructionIds).size).toBe(2);

		const repeatedHost = document.createElement("div");
		repeatedHost.innerHTML = renderToString(content);
		expect(
			Array.from(repeatedHost.querySelectorAll("[data-sortable-handle]")).map((handle) => handle.getAttribute("aria-describedby"))
		).toEqual(instructionIds);

		document.body.append(host);
		const consoleError = vi.spyOn(console, "error");
		const onRecoverableError = vi.fn();
		let root: ReturnType<typeof hydrateRoot> | undefined;

		try {
			await act(async () => {
				root = hydrateRoot(host, content, { onRecoverableError });
			});

			expect(onRecoverableError).not.toHaveBeenCalled();
			expect(consoleError.mock.calls.flat().join(" ")).not.toMatch(/hydrat|didn.t match|server rendered/i);
			const hydratedHandles = Array.from(host.querySelectorAll("[data-sortable-handle]"));
			expect(hydratedHandles.map((handle) => handle.getAttribute("aria-describedby"))).toEqual(instructionIds);

			for (const [index, handle] of hydratedHandles.entries()) {
				expect(handle).toBe(handles[index]);
				const instructionId = handle.getAttribute("aria-describedby");
				if (!instructionId) throw new Error("Ручка перетаскивания потеряла ссылку на инструкцию.");

				const instruction = document.getElementById(instructionId);
				expect(instruction).not.toBeNull();
				expect(instruction?.textContent?.trim()).not.toBe("");
			}
		} finally {
			await act(async () => root?.unmount());
			consoleError.mockRestore();
			host.remove();
		}
	});

	it("сохраняет явно переданный идентификатор инструкции", () => {
		const contextId = "editor-row-instructions";
		const host = document.createElement("div");
		host.innerHTML = renderToString(
			<Sortable.Root id={contextId}>
				<Sortable.Container containerId="rows" items={["first"]}>
					<Sortable.Item id="first">
						<Sortable.Handle as="button">Переместить строку</Sortable.Handle>
					</Sortable.Item>
				</Sortable.Container>
			</Sortable.Root>
		);

		expect(host.querySelector("[data-sortable-handle]")?.getAttribute("aria-describedby")).toBe(contextId);
	});
});
