import { useCallback, useLayoutEffect, useRef, type PointerEvent } from "react";

import { type MenuPoint } from "@ryuzaki13/react-foundation-lib/context-menu";

import { type ContextMenuEventPhase } from "./contextMenuTriggerTypes";

const SECONDARY_POINTER_BUTTON = 2;
const SECONDARY_POINTER_BUTTON_MASK = 2;
const CONTEXT_MENU_DRAG_THRESHOLD_PIXELS = 4;
const GESTURE_PRESSED = "pressed";
const GESTURE_RELEASED = "released";
const GESTURE_CANCELLED = "cancelled";
const GESTURE_OPENED = "opened";

type ContextMenuOpenRequest = {
	readonly point: MenuPoint;
	readonly trigger: HTMLElement;
};

type ContextMenuRightGesture = {
	readonly pointerId: number;
	readonly startX: number;
	readonly startY: number;
	state: typeof GESTURE_PRESSED | typeof GESTURE_RELEASED | typeof GESTURE_CANCELLED | typeof GESTURE_OPENED;
	request: ContextMenuOpenRequest | null;
};

type ContextMenuReleaseGestureOptions = {
	readonly enabled: boolean;
	readonly eventPhase: ContextMenuEventPhase;
	readonly onOpen: (point: MenuPoint, trigger: HTMLElement) => void;
	readonly onStart: () => void;
};

type ContextMenuReleaseGesture = {
	readonly begin: (event: PointerEvent<HTMLElement>) => void;
	readonly request: (point: MenuPoint, trigger: HTMLElement) => void;
	readonly cancel: () => void;
	readonly reset: () => void;
};

/** Соединяет native contextmenu с завершением короткого правого клика, не забирая pointer у стороннего SDK. */
export function useContextMenuReleaseGesture({
	enabled,
	eventPhase,
	onOpen,
	onStart
}: ContextMenuReleaseGestureOptions): ContextMenuReleaseGesture {
	const gesture = useRef<ContextMenuRightGesture | null>(null);
	const removeObservers = useRef<(() => void) | null>(null);
	const opener = useRef<ContextMenuReleaseGestureOptions["onOpen"] | null>(null);
	const stopObserving = useCallback(() => {
		removeObservers.current?.();
		removeObservers.current = null;
	}, []);
	const cancel = useCallback(() => {
		const current = gesture.current;
		if (current) {
			// Tombstone подавляет поздний contextmenu отменённого жеста, пока не начнётся новый ввод.
			current.state = GESTURE_CANCELLED;
			current.request = null;
		}
		stopObserving();
	}, [stopObserving]);
	const reset = useCallback(() => {
		stopObserving();
		gesture.current = null;
	}, [stopObserving]);

	// Document listeners используют последний committed callback, не сохраняя замыкание прежнего consumer.
	useLayoutEffect(() => {
		opener.current = enabled ? onOpen : null;

		return () => {
			opener.current = null;
		};
	}, [enabled, onOpen]);
	useLayoutEffect(() => cancel, [enabled, eventPhase, cancel]);

	const openReleased = useCallback(() => {
		const current = gesture.current;
		if (current?.state !== GESTURE_RELEASED || !current.request) return;

		const request = current.request;
		current.state = GESTURE_OPENED;
		current.request = null;
		stopObserving();
		if (request.trigger.isConnected) opener.current?.(request.point, request.trigger);
	}, [stopObserving]);
	const begin = useCallback(
		(event: PointerEvent<HTMLElement>) => {
			if (!enabled) return;
			reset();
			if (event.button !== SECONDARY_POINTER_BUTTON || event.pointerType === "touch") return;

			const current: ContextMenuRightGesture = {
				pointerId: event.pointerId,
				startX: event.clientX,
				startY: event.clientY,
				state: GESTURE_PRESSED,
				request: null
			};
			gesture.current = current;
			const document = event.currentTarget.ownerDocument;
			const window = document.defaultView;
			const moved = (pointer: globalThis.PointerEvent) =>
				(pointer.clientX - current.startX) ** 2 + (pointer.clientY - current.startY) ** 2 > CONTEXT_MENU_DRAG_THRESHOLD_PIXELS ** 2;
			const onMove = (pointer: globalThis.PointerEvent) => {
				if (
					gesture.current === current &&
					current.state === GESTURE_PRESSED &&
					pointer.pointerId === current.pointerId &&
					(pointer.buttons & SECONDARY_POINTER_BUTTON_MASK) !== 0 &&
					moved(pointer)
				)
					cancel();
			};
			const stopPointerObservers = () => {
				document.removeEventListener("pointermove", onMove, true);
				document.removeEventListener("pointerup", onUp, true);
				document.removeEventListener("pointercancel", onCancel, true);
			};
			const onUp = (pointer: globalThis.PointerEvent) => {
				if (
					gesture.current !== current ||
					current.state !== GESTURE_PRESSED ||
					pointer.pointerId !== current.pointerId ||
					pointer.button !== SECONDARY_POINTER_BUTTON
				)
					return;
				if (moved(pointer)) {
					cancel();
					return;
				}

				current.state = GESTURE_RELEASED;
				stopPointerObservers();
				openReleased();
			};
			const onCancel = (pointer: globalThis.PointerEvent) => {
				if (gesture.current === current && pointer.pointerId === current.pointerId) cancel();
			};

			// Capture видит завершение вне trigger и pointer capture SDK; ни одно pointer-событие не подавляется.
			document.addEventListener("pointermove", onMove, true);
			document.addEventListener("pointerup", onUp, true);
			document.addEventListener("pointercancel", onCancel, true);
			window?.addEventListener("blur", cancel);
			removeObservers.current = () => {
				stopPointerObservers();
				window?.removeEventListener("blur", cancel);
			};
			onStart();
		},
		[enabled, reset, cancel, openReleased, onStart]
	);
	const request = useCallback(
		(point: MenuPoint, trigger: HTMLElement) => {
			if (!enabled) return;
			const current = gesture.current;
			if (!current) {
				// ContextMenu без правого pointer-жеста (например, Ctrl+click) сохраняет native-семантику.
				opener.current?.(point, trigger);
				return;
			}
			if (current.state === GESTURE_CANCELLED || current.state === GESTURE_OPENED) return;

			current.request = { point: { x: point.x, y: point.y }, trigger };
			openReleased();
		},
		[enabled, openReleased]
	);

	return { begin, request, cancel, reset };
}
