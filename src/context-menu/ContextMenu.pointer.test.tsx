// @vitest-environment jsdom

import { act, type ComponentProps } from "react";

import { fireEvent, waitForElementToBeRemoved } from "@testing-library/dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ContextMenuPointerSurface } from "./ContextMenuPointerSurface.fixture.test";

type SurfaceOptions = ComponentProps<typeof ContextMenuPointerSurface>;
type PointerPhase = "pointerdown" | "pointermove" | "pointerup" | "pointercancel";

describe("ContextMenu: правый клик без перетаскивания", () => {
	let container: HTMLDivElement;
	let root: Root;
	let currentSurface: HTMLDivElement | null;
	const onOpenChange = vi.fn<(open: boolean) => void>();
	const onSurface = (element: HTMLDivElement | null) => {
		currentSurface = element;
	};
	const surface = () => {
		if (!currentSurface) throw new Error("Поверхность ещё не смонтирована.");

		return currentSurface;
	};
	const render = (options: Partial<SurfaceOptions> = {}) =>
		act(async () =>
			root.render(
				<ContextMenuPointerSurface pointerOpenTiming="release" onOpenChange={onOpenChange} onSurface={onSurface} {...options} />
			)
		);
	const pointer = async (target: EventTarget, phase: PointerPhase, point = { x: 20, y: 25 }, buttons = phase === "pointerup" ? 0 : 2) => {
		// jsdom не везде предоставляет PointerEvent. Здесь задаётся только форма внешнего DOM-события.
		const event = new MouseEvent(phase, {
			bubbles: true,
			cancelable: true,
			button: phase === "pointermove" ? -1 : 2,
			buttons,
			clientX: point.x,
			clientY: point.y
		});
		Object.defineProperties(event, {
			pointerId: { value: 7 },
			pointerType: { value: "mouse" },
			isPrimary: { value: true }
		});
		await act(async () => target.dispatchEvent(event));

		return event;
	};
	const context = async (target: EventTarget = surface()) => {
		const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: 20, clientY: 25 });
		await act(async () => target.dispatchEvent(event));

		return event;
	};
	const close = async () => {
		const menu = document.querySelector('[role="menu"]');
		if (!menu) throw new Error("Нет открытого меню.");

		await act(async () => fireEvent.keyDown(menu, { key: "Escape" }));
		if (menu.isConnected) await waitForElementToBeRemoved(menu);
	};
	const expectClosed = () => {
		expect(document.querySelector('[role="menu"]')).toBeNull();
		expect(onOpenChange).not.toHaveBeenCalled();
	};

	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
		currentSurface = null;
		container = document.createElement("div");
		document.body.append(container);
		root = createRoot(container);
	});

	afterEach(async () => {
		await act(async () => root.unmount());
		container.remove();
		vi.unstubAllGlobals();
	});

	it.each(["early", "late"] as const)("открывается ровно один раз после завершения клика при %s contextmenu", async (timing) => {
		await render();
		surface().focus();
		const down = await pointer(surface(), "pointerdown");
		if (timing === "early") {
			const request = await context();
			expect(request.defaultPrevented).toBe(true);
		}
		expectClosed();
		expect(document.activeElement).toBe(surface());

		// Отпускание вне Trigger не теряет уже разрешённую вложенную цель и не требует pointer capture у UI.
		const up = await pointer(document.body, "pointerup");
		if (timing === "late") {
			expectClosed();
			await context();
		}
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
		expect(document.querySelector('[role="menu"]')).not.toBeNull();
		await vi.waitFor(() => expect(document.activeElement?.getAttribute("role")).toBe("menuitem"));
		expect(down.defaultPrevented || up.defaultPrevented).toBe(false);

		await context();
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
	});

	it("отменяет ранний запрос при drag за пределами Trigger и разрешает следующий короткий клик", async () => {
		await render();
		surface().focus();
		const down = await pointer(surface(), "pointerdown");
		await context();
		const move = await pointer(document.body, "pointermove", { x: 90, y: 70 });
		const up = await pointer(document.body, "pointerup", { x: 90, y: 70 });
		await context();
		expectClosed();
		expect(document.activeElement).toBe(surface());
		expect([down, move, up].every((event) => !event.defaultPrevented)).toBe(true);

		await pointer(surface(), "pointerdown");
		await pointer(document.body, "pointerup");
		await context();
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
	});

	it.each(["pointercancel", "blur"] as const)("%s отменяет запрос и запрещает его позднее открытие", async (reason) => {
		await render();
		await pointer(surface(), "pointerdown");
		await context();
		if (reason === "pointercancel") await pointer(document, "pointercancel");
		else await act(async () => window.dispatchEvent(new Event("blur")));

		await pointer(document.body, "pointerup");
		await context();
		expectClosed();

		// Cancel-state относится к pointer-жесту и не запрещает явную клавиатурную команду.
		await act(async () => fireEvent.keyDown(surface(), { key: "F10", shiftKey: true }));
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
	});

	it("unmount отменяет ожидающий запрос, а поздний pointerup не открывает меню прежнего экземпляра", async () => {
		await render();
		await pointer(surface(), "pointerdown");
		await context();
		await act(async () => root.unmount());
		root = createRoot(container);

		await pointer(document.body, "pointerup");
		expectClosed();
		await render();
		await pointer(surface(), "pointerdown");
		await context();
		await pointer(document.body, "pointerup");
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
	});

	it("capture обрабатывает запрос до SDK, сохраняя pointer-жесты и veto обработчика выбранной фазы", async () => {
		const onSdkEvent = vi.fn<(event: Event) => void>();
		const onBubble = vi.fn<NonNullable<SurfaceOptions["onContextMenu"]>>();
		await render({ contextMenuEventPhase: "capture", sdk: true, onSdkEvent, onContextMenu: onBubble });
		const down = await pointer(surface(), "pointerdown");
		await context();
		expectClosed();
		const up = await pointer(surface(), "pointerup");
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
		expect(onBubble).toHaveBeenCalledOnce();
		expect(onSdkEvent.mock.calls.map(([event]) => event.type)).toEqual(["pointerdown", "contextmenu", "pointerup"]);
		expect(down.defaultPrevented || up.defaultPrevented).toBe(false);
		await close();

		for (const phase of ["capture", "bubble"] as const) {
			onOpenChange.mockClear();
			onBubble.mockClear();
			const veto = vi.fn<NonNullable<SurfaceOptions["onContextMenu"]>>((event) => event.preventDefault());
			await render({
				contextMenuEventPhase: phase,
				onContextMenuCapture: phase === "capture" ? veto : undefined,
				onContextMenu: phase === "bubble" ? veto : onBubble
			});
			await pointer(surface(), "pointerdown");
			await context();
			await pointer(document.body, "pointerup");
			expectClosed();
			expect(veto).toHaveBeenCalledOnce();
			if (phase === "capture") expect(onBubble).toHaveBeenCalledOnce();
		}
	});

	it("сохраняет делегированную цель до отпускания вне поверхности и не открывает меню вне разрешённой цели", async () => {
		await render({
			resolveTrigger: (target) => (target instanceof Element ? target.closest<HTMLElement>("[data-context-menu-target]") : null)
		});
		const target = surface().querySelector<HTMLElement>("[data-context-menu-target]");
		if (!target) throw new Error("Нет делегированной цели.");

		target.focus();
		await pointer(target, "pointerdown");
		await context(target);
		await pointer(document.body, "pointerup");
		expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
		await vi.waitFor(() => expect(document.activeElement?.getAttribute("role")).toBe("menuitem"));
		await close();
		expect(document.activeElement).toBe(target);

		onOpenChange.mockClear();
		await pointer(surface(), "pointerdown");
		await context();
		await pointer(document.body, "pointerup");
		expectClosed();
	});
});
