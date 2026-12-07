import React, { useCallback, useRef } from "react";

import { FloatingPortal, useDismiss } from "@floating-ui/react";
import { getOrCreatePortalRoot, useClickOutside, useEscapeDismiss, useOverlayFocus } from "@ryuzaki13/react-foundation-lib/dom";
import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { TooltipArrow } from "../../floating-arrow";
import { MODAL_PORTAL_ROOT_ID } from "../../modal/modalPortalConstants";
import { usePopoverModal } from "../model/usePopoverModal";

import styles from "./Popover.module.scss";
import { usePopoverContext } from "./PopoverContext";

export type PopoverContentProps = Readonly<{
	children: React.ReactNode | ((ctx: { setClose: () => void }) => React.ReactNode);
	onClose?: () => void;
	closeOnOutside?: boolean;
	closeOnEscape?: boolean;
	disableOutsideClick?: boolean;
	background?: "primary" | "secondary";
	/** Геометрия и оформление предметного содержимого остаются у потребителя. */
	className?: string;
	style?: React.CSSProperties;
}> &
	Pick<React.HTMLAttributes<HTMLDivElement>, "role" | "aria-label" | "aria-labelledby" | "aria-describedby">;

/**
 * Содержимое Popover, отображаемое в общем портале.
 * Компонент не навязывает ARIA-role: consumer задаёт семантику содержимого
 * явно и добавляет доступное имя для ролей, которым оно требуется.
 * В modal-режиме по умолчанию используется dialog и клик по фону не закрывает панель.
 */
export function PopoverContent({
	children,
	onClose,
	closeOnOutside,
	closeOnEscape = true,
	disableOutsideClick = false,
	background = "secondary",
	className,
	style,
	role,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
	"aria-describedby": ariaDescribedBy
}: PopoverContentProps) {
	const { open, setOpen, refs, floatingStyles, middlewareData, placement, arrowRef, contentId, modal, context } = usePopoverContext();
	const isTopModal = usePopoverModal({
		active: open && modal,
		contentId,
		restoreFocusTarget: () => (refs.reference.current instanceof HTMLElement ? refs.reference.current : null)
	});
	const floatingElementRef = useRef<HTMLDivElement | null>(null);
	const setFloating = useCallback(
		(node: HTMLDivElement | null) => {
			floatingElementRef.current = node;
			refs.setFloating(node);
		},
		[refs]
	);

	const floatingRef = useOverlayFocus<HTMLDivElement>({
		active: open && (!modal || isTopModal),
		initialFocus: "container",
		trapFocus: modal,
		restoreFocus: !modal,
		containerRef: floatingElementRef
	});

	const setClose = useCallback(() => {
		if (!open) return;
		setOpen(false);
		onClose?.();
	}, [setOpen, onClose, open]);

	useEscapeDismiss({
		active: open && !modal,
		enabled: closeOnEscape,
		onDismiss: setClose,
		containerRef: floatingRef as React.RefObject<HTMLElement | null>
	});

	const dismissModal = useCallback(
		(nextOpen: boolean, event?: Event) => {
			// Поисковый Select обрабатывает Escape в trigger, сохраняя там фокус.
			// Его preventDefault означает, что закрывать родительскую панель ещё рано.
			if (!nextOpen && !event?.defaultPrevented) setClose();
		},
		[setClose]
	);

	// Bubbling Escape сначала даёт вложенному picker закрыть свой список.
	// Прежний немодальный контракт сохраняет Foundation DOM dismiss без изменений.
	useDismiss(
		{ ...context, onOpenChange: dismissModal },
		{ enabled: modal && isTopModal && closeOnEscape, outsidePress: false, ancestorScroll: false }
	);

	const outsideClose = useCallback(() => {
		if (!open || disableOutsideClick || (modal && !isTopModal)) return;
		if (closeOnOutside ?? !modal) setClose();
	}, [open, disableOutsideClick, closeOnOutside, modal, isTopModal, setClose]);

	useClickOutside([refs.floating as React.RefObject<HTMLElement>, refs.reference as React.RefObject<HTMLElement>], outsideClose);

	if (!open) return null;

	return (
		<FloatingPortal root={modal ? getOrCreatePortalRoot(MODAL_PORTAL_ROOT_ID) : undefined}>
			<div
				id={contentId}
				ref={setFloating}
				style={{ ...style, ...floatingStyles }}
				className={cn(styles.popover, styles[background], modal && styles.blocking, className)}
				role={role ?? (modal ? "dialog" : undefined)}
				aria-modal={modal || undefined}
				inert={modal && !isTopModal ? true : undefined}
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledBy}
				aria-describedby={ariaDescribedBy}
				tabIndex={-1}>
				{typeof children === "function" ? children({ setClose }) : children}
				<TooltipArrow ref={arrowRef} placement={placement} middlewareData={middlewareData} />
			</div>
		</FloatingPortal>
	);
}
