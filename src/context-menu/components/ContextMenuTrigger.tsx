import {
	cloneElement,
	type HTMLAttributes,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	type ReactElement,
	type Ref
} from "react";

import { getMenuPointFromEvent } from "@ryuzaki13/react-foundation-lib/context-menu";

import {
	CONTEXT_MENU_PHASE_BUBBLE,
	CONTEXT_MENU_PHASE_CAPTURE,
	CONTEXT_MENU_POINTER_NATIVE,
	CONTEXT_MENU_POINTER_RELEASE,
	type ContextMenuEventPhase,
	type ContextMenuPointerOpenTiming
} from "../model/contextMenuTriggerTypes";
import { useContextMenuReleaseGesture } from "../model/useContextMenuReleaseGesture";

import { assignRef } from "./helpers";
import { useMenuContext } from "./MenuContext";
import { MENU_KEY_CONTEXT_MENU, MENU_KEY_F10, MENU_TRIGGER_CONTEXT_MENU } from "./menuInteractionConstants";

export interface ContextMenuTriggerProps {
	children: ReactElement<HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }>;
	/** Позволяет одному ContextMenu обслуживать множество вложенных целей без отдельного floating-ui runtime на каждую строку или ячейку. */
	resolveTrigger?: (eventTarget: EventTarget | null) => HTMLElement | null;
	/** В release правый клик открывает меню после отпускания без drag; keyboard и остальные native-вызовы сохраняются. */
	pointerOpenTiming?: ContextMenuPointerOpenTiming;
	/** Capture позволяет обработать contextmenu до стороннего SDK. Отменять открытие нужно handler-ом выбранной фазы. */
	contextMenuEventPhase?: ContextMenuEventPhase;
}

export function ContextMenuTrigger({
	children,
	resolveTrigger,
	pointerOpenTiming = CONTEXT_MENU_POINTER_NATIVE,
	contextMenuEventPhase = CONTEXT_MENU_PHASE_BUBBLE
}: ContextMenuTriggerProps) {
	const {
		mode,
		open,
		menuId,
		triggerId,
		registerTriggerElement,
		onTriggerContextMenu,
		onTriggerKeyDown,
		openContextMenuAtPoint,
		closeMenu
	} = useMenuContext();
	const release = useContextMenuReleaseGesture({
		enabled: pointerOpenTiming === CONTEXT_MENU_POINTER_RELEASE,
		eventPhase: contextMenuEventPhase,
		onOpen: openContextMenuAtPoint,
		onStart: () => {
			if (open) closeMenu();
		}
	});

	if (mode !== MENU_TRIGGER_CONTEXT_MENU) {
		throw new Error("ContextMenu.Trigger must be used within <ContextMenu>");
	}

	const onContextMenu = (event: MouseEvent<HTMLElement>) => {
		if (contextMenuEventPhase === CONTEXT_MENU_PHASE_CAPTURE) children.props.onContextMenuCapture?.(event);
		else children.props.onContextMenu?.(event);
		if (event.defaultPrevented) {
			release.cancel();
			return;
		}

		const triggerElement = resolveTrigger ? resolveTrigger(event.target) : event.currentTarget;
		if (!triggerElement) {
			release.cancel();
			return;
		}
		if (pointerOpenTiming === CONTEXT_MENU_POINTER_RELEASE) {
			event.preventDefault();
			release.request(getMenuPointFromEvent(event), triggerElement);
		} else onTriggerContextMenu(event, triggerElement);
	};

	return cloneElement(children, {
		id: children.props.id ?? triggerId,
		ref: (node: HTMLElement | null) => {
			const childRef = (children.props as { ref?: Ref<HTMLElement> }).ref;
			assignRef(childRef, node);
			registerTriggerElement(node);
		},
		tabIndex: resolveTrigger ? children.props.tabIndex : (children.props.tabIndex ?? 0),
		"aria-haspopup": "menu",
		"aria-controls": open ? menuId : undefined,
		"aria-keyshortcuts": children.props["aria-keyshortcuts"] ?? "Shift+F10",
		...(contextMenuEventPhase === CONTEXT_MENU_PHASE_CAPTURE ? { onContextMenuCapture: onContextMenu } : { onContextMenu }),
		...(pointerOpenTiming === CONTEXT_MENU_POINTER_RELEASE
			? {
					onPointerDownCapture: (event: PointerEvent<HTMLElement>) => {
						children.props.onPointerDownCapture?.(event);
						release.begin(event);
					}
				}
			: {}),
		onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
			children.props.onKeyDown?.(event);
			if (event.defaultPrevented) return;
			if (event.key === MENU_KEY_CONTEXT_MENU || (event.shiftKey && event.key === MENU_KEY_F10)) release.reset();
			const triggerElement = resolveTrigger ? resolveTrigger(event.target) : event.currentTarget;
			if (triggerElement) onTriggerKeyDown(event, triggerElement);
		}
	});
}
