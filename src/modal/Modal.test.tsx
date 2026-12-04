import { useState } from "react";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Button } from "../button";
import { TabsModal } from "../tabs-modal";

import { Modal } from "./Modal";
import { ModalContent } from "./ModalContent";
import { ModalFooter } from "./ModalFooter";
import { ModalManagerProvider } from "./ModalManagerProvider";
import { ModalToolbar } from "./ModalToolbar";

beforeEach(() => {
	vi.stubGlobal("scrollTo", vi.fn());
	vi.stubGlobal(
		"matchMedia",
		vi.fn().mockReturnValue({
			matches: false,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		})
	);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	document.getElementById("modal-root")?.remove();
	document.getElementById("app-root")?.remove();
});

function ControlledModal() {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<ModalManagerProvider>
			<Button onClick={() => setIsOpen(true)}>Открыть</Button>
			<Modal open={isOpen} title="Проверка анимации" onClose={() => setIsOpen(false)}>
				<ModalContent>Содержимое</ModalContent>
				<ModalFooter>
					<Button onClick={() => setIsOpen(false)}>Закрыть</Button>
				</ModalFooter>
			</Modal>
		</ModalManagerProvider>
	);
}

describe("Modal", () => {
	it("сохраняет DOM-id окна и секций отдельно от внутренних ARIA-связей", async () => {
		render(
			<Modal id="record-window" open title="Карточка" onClose={() => undefined}>
				<ModalToolbar id="record-toolbar">Команды</ModalToolbar>
				<ModalContent id="record-content" scrollable>
					Содержимое
				</ModalContent>
				<ModalFooter id="record-footer">Действия</ModalFooter>
			</Modal>
		);

		const dialog = await screen.findByRole("dialog", { name: "Карточка" });
		const titleId = dialog.getAttribute("aria-labelledby");
		const descriptionId = dialog.getAttribute("aria-describedby");

		expect(document.getElementById("record-window")).toBe(dialog);
		expect(document.querySelectorAll("#record-window")).toHaveLength(1);
		expect(titleId && document.getElementById(titleId)?.tagName).toBe("H3");
		expect(descriptionId && document.getElementById(descriptionId)?.contains(document.getElementById("record-content"))).toBe(true);
		for (const id of ["record-toolbar", "record-content", "record-footer"]) {
			expect(dialog.contains(document.getElementById(id))).toBe(true);
			expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
		}
	});

	it("применяет id TabsModal только к dialog, сохраняя связи вкладки с панелью", async () => {
		render(
			<TabsModal id="tabbed-window" open title="Записи" onClose={() => undefined}>
				<TabsModal.Tab id="details" title="Детали">
					<TabsModal.Content>Содержимое вкладки</TabsModal.Content>
				</TabsModal.Tab>
			</TabsModal>
		);

		const dialog = await screen.findByRole("dialog", { name: "Записи" });
		const tab = screen.getByRole("tab");
		const panelId = tab.getAttribute("aria-controls");
		const panel = panelId ? document.getElementById(panelId) : null;

		expect(document.getElementById("tabbed-window")).toBe(dialog);
		expect(document.querySelectorAll("#tabbed-window")).toHaveLength(1);
		expect(panel?.getAttribute("aria-labelledby")).toBe(tab.id);
		expect(panel?.contains(screen.getByText("Содержимое вкладки"))).toBe(true);
	});

	it("передаёт keyboard frame общему portal-root и освобождает его после unmount", async () => {
		vi.stubGlobal("visualViewport", Object.assign(new EventTarget(), { width: 390, height: 320, offsetTop: 90, offsetLeft: 0 }));
		const view = render(
			<ModalManagerProvider>
				<Modal open onClose={() => undefined}>
					<ModalContent>Содержимое</ModalContent>
				</Modal>
			</ModalManagerProvider>
		);
		const portalRoot = document.getElementById("modal-root");
		await waitFor(() => expect(portalRoot?.style.getPropertyValue("--visual-viewport-height")).toBe("320px"));
		expect(portalRoot?.style.getPropertyValue("--visual-viewport-top")).toBe("90px");
		view.unmount();
		expect(portalRoot?.style.getPropertyValue("--visual-viewport-height")).toBe("");
	});

	it("передает пользовательскую высоту только в desktop CSS-переменную", async () => {
		render(
			<Modal open title="Проверка высоты" height="min(34rem, 70dvh)" onClose={() => undefined}>
				<ModalContent>Содержимое</ModalContent>
			</Modal>
		);

		const dialog = await screen.findByRole("dialog", { name: "Проверка высоты" });

		expect(dialog.style.height).toBe("");
		expect(dialog.style.getPropertyValue("--modal-height")).toBe("min(34rem, 70dvh)");
	});

	it("создает внутреннюю область прокрутки для scrollable content", async () => {
		render(
			<Modal open title="Прокручиваемая модалка" onClose={vi.fn()}>
				<ModalContent scrollable>Длинное содержимое</ModalContent>
			</Modal>
		);

		const dialog = await screen.findByRole("dialog", { name: "Прокручиваемая модалка" });

		expect(dialog.querySelector(".scrollable")).not.toBeNull();
	});

	it("сохраняет dialog до завершения exit-анимации и возвращает фокус", async () => {
		const appRoot = document.createElement("div");
		appRoot.id = "app-root";
		document.body.append(appRoot);
		render(<ControlledModal />, { container: appRoot });

		const trigger = screen.getByRole("button", { name: "Открыть" });
		trigger.focus();
		act(() => fireEvent.click(trigger));

		const dialog = await screen.findByRole("dialog", { name: "Проверка анимации" });

		act(() => fireEvent.click(screen.getByRole("button", { name: "Закрыть" })));

		expect(screen.getByRole("dialog", { name: "Проверка анимации" })).toBe(dialog);
		await waitFor(() => expect(screen.queryByRole("dialog", { name: "Проверка анимации" })).toBeNull());
		await waitFor(() => expect(document.activeElement).toBe(trigger));
	});
});
