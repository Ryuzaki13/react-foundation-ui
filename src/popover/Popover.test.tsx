import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Modal, ModalContent, ModalManagerProvider } from "../modal";
import { Select } from "../select";

import { Popover } from "./components/Popover";

beforeEach(() => {
	vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	document.getElementById("modal-root")?.remove();
	document.getElementById("app-root")?.remove();
});

describe("Popover", () => {
	it("связывает trigger с немодальным содержимым и возвращает фокус после закрытия", async () => {
		const user = userEvent.setup();

		render(
			<Popover>
				<Popover.Trigger>
					<button type="button">Открыть</button>
				</Popover.Trigger>
				<Popover.Content>
					<button type="button">Действие</button>
				</Popover.Content>
			</Popover>
		);

		const trigger = screen.getByRole("button", { name: "Открыть" });
		expect(trigger.getAttribute("aria-expanded")).toBe("false");

		await user.click(trigger);

		const contentId = trigger.getAttribute("aria-controls");
		const content = contentId ? document.getElementById(contentId) : null;
		expect(content).not.toBeNull();
		expect(content?.hasAttribute("role")).toBe(false);
		expect(content?.hasAttribute("aria-modal")).toBe(false);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		await waitFor(() => expect(document.activeElement).toBe(content));

		await user.keyboard("{Escape}");
		await waitFor(() => expect(document.getElementById(contentId ?? "")).toBeNull());
		expect(document.activeElement).toBe(trigger);
	});

	it("передаёт явную немодальную dialog-семантику и доступное имя", async () => {
		const user = userEvent.setup();

		render(
			<Popover>
				<Popover.Trigger>
					<button type="button">Настройки</button>
				</Popover.Trigger>
				<Popover.Content role="dialog" aria-label="Настройки отображения">
					Содержимое
				</Popover.Content>
			</Popover>
		);

		await user.click(screen.getByRole("button", { name: "Настройки" }));

		const dialog = screen.getByRole("dialog", { name: "Настройки отображения" });
		expect(dialog.hasAttribute("aria-modal")).toBe(false);
	});

	it("блокирует фон до закрытия и возвращает фокус исходному trigger", async () => {
		const user = userEvent.setup();
		const appRoot = document.createElement("div");
		appRoot.id = "app-root";
		document.body.append(appRoot);

		render(
			<ModalManagerProvider>
				<Popover modal strategy="fixed">
					<Popover.Trigger>
						<button type="button">Настроить</button>
					</Popover.Trigger>
					<Popover.Content aria-label="Настройка" className="custom-panel" style={{ width: 640 }}>
						<button type="button">Действие</button>
					</Popover.Content>
				</Popover>
			</ModalManagerProvider>,
			{ container: appRoot }
		);
		const trigger = screen.getByRole("button", { name: "Настроить" });
		await user.click(trigger);

		const dialog = screen.getByRole("dialog", { name: "Настройка" });
		expect(dialog.getAttribute("aria-modal")).toBe("true");
		expect(dialog.classList.contains("custom-panel")).toBe(true);
		expect(dialog.style.width).toBe("640px");
		expect(dialog.style.position).toBe("fixed");
		await waitFor(() => expect(appRoot.hasAttribute("inert")).toBe(true));

		const backdrop = document.getElementById("modal-root");
		if (!backdrop) throw new Error("Отсутствует общий блокирующий слой.");
		await user.click(backdrop);
		expect(screen.getByRole("dialog", { name: "Настройка" })).toBe(dialog);

		await user.keyboard("{Escape}");
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
		await waitFor(() => expect(appRoot.hasAttribute("inert")).toBe(false));
		await waitFor(() => expect(document.activeElement).toBe(trigger));
	});

	it("закрывает вложенный Select по Escape раньше блокирующего popover", async () => {
		const user = userEvent.setup();
		render(
			<ModalManagerProvider>
				<Popover modal>
					<Popover.Trigger>
						<button type="button">Настроить</button>
					</Popover.Trigger>
					<Popover.Content aria-label="Настройка">
						<Select
							label="Вариант"
							searchable
							options={["Первый", "Второй"]}
							value="Первый"
							getOptionKey={(item) => item}
							getOptionLabel={(item) => item}
							onChange={() => undefined}
						/>
					</Popover.Content>
				</Popover>
			</ModalManagerProvider>
		);
		await user.click(screen.getByRole("button", { name: "Настроить" }));
		await user.click(screen.getByRole("combobox", { name: "Вариант" }));
		await user.keyboard("{ArrowDown}");
		await screen.findByRole("listbox");

		await user.keyboard("{Escape}");
		await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
		expect(screen.getByRole("dialog", { name: "Настройка" })).not.toBeNull();

		await user.keyboard("{Escape}");
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	});

	it("не закрывает нижний popover по клику внутри верхнего окна", async () => {
		const user = userEvent.setup();
		render(
			<ModalManagerProvider>
				<Popover modal defaultOpen>
					<Popover.Content aria-label="Нижняя панель" closeOnOutside>
						<button type="button">Действие панели</button>
					</Popover.Content>
				</Popover>
				<Modal open title="Верхнее окно" onClose={() => undefined}>
					<ModalContent>
						<button type="button">Действие верхнего окна</button>
					</ModalContent>
				</Modal>
			</ModalManagerProvider>
		);

		await user.click(await screen.findByRole("button", { name: "Действие верхнего окна" }));
		expect(screen.getByRole("dialog", { name: "Нижняя панель", hidden: true })).not.toBeNull();
		expect(screen.getByRole("dialog", { name: "Верхнее окно" })).not.toBeNull();
	});

	it("сохраняет фокус верхнего окна при программном закрытии нижнего popover", async () => {
		const user = userEvent.setup();
		const windows = (popoverOpen: boolean, topOpen: boolean) => (
			<ModalManagerProvider>
				<Modal open title="Основное окно" onClose={() => undefined}>
					<ModalContent>
						<Popover modal open={popoverOpen} onOpenChange={() => undefined}>
							<Popover.Trigger>
								<button type="button">Настроить запись</button>
							</Popover.Trigger>
							<Popover.Content aria-label="Нижняя панель">
								<button type="button">Действие панели</button>
							</Popover.Content>
						</Popover>
					</ModalContent>
				</Modal>
				<Modal open={topOpen} title="Верхнее окно" onClose={() => undefined}>
					<ModalContent>
						<button type="button">Действие верхнего окна</button>
					</ModalContent>
				</Modal>
			</ModalManagerProvider>
		);
		const view = render(windows(false, false));
		const trigger = await screen.findByRole("button", { name: "Настроить запись" });
		await user.click(trigger);
		view.rerender(windows(true, false));
		await screen.findByRole("dialog", { name: "Нижняя панель" });

		view.rerender(windows(true, true));
		const topAction = await screen.findByRole("button", { name: "Действие верхнего окна" });
		await user.click(topAction);
		expect(document.activeElement).toBe(topAction);

		view.rerender(windows(false, true));
		await waitFor(() => expect(screen.queryByRole("dialog", { name: "Нижняя панель" })).toBeNull());
		// Возврат фокуса выполняется в animation frame: ранний assert до него скрыл бы регрессию.
		await act(async () => {
			await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
		});

		expect(trigger.isConnected).toBe(true);
		expect(screen.getByRole("dialog", { name: "Верхнее окно" })).not.toBeNull();
		expect(document.activeElement).toBe(topAction);
	});
});
