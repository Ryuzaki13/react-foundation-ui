import React, { useCallback, useId, useRef, useState } from "react";

import {
	arrow,
	autoUpdate,
	flip,
	size as floatingSize,
	offset,
	shift,
	useFloating,
	type Placement,
	type Strategy
} from "@floating-ui/react";

import { applyPopoverAvailableSize } from "../lib/applyPopoverAvailableSize";

import { PopoverContent } from "./PopoverContent";
import { PopoverContext } from "./PopoverContext";
import { PopoverTrigger } from "./PopoverTrigger";

const POPOVER_VIEWPORT_PADDING = 16;
const POPOVER_ANCHOR_GAP_PX = 8;

export interface PopoverProps {
	children: React.ReactNode;
	placement?: Placement;
	/** Закрепление окна относительно документа или видимой области. */
	strategy?: Strategy;
	/** Блокирует фон, сохраняя якорное положение панели. */
	modal?: boolean;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
}

/**
 * Якорный Popover с необязательной блокировкой фона.
 * По умолчанию остаётся немодальным; modal использует общий стек окон,
 * не меняя состав и расположение содержимого на стандартную модалку.
 */
export function Popover({
	children,
	open: controlledOpen,
	defaultOpen,
	onOpenChange,
	placement = "bottom",
	strategy = "absolute",
	modal = false
}: PopoverProps) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
	const contentId = useId();

	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : uncontrolledOpen;
	const setOpen = useCallback<React.Dispatch<React.SetStateAction<boolean>>>(
		(value) => {
			const next = typeof value === "function" ? value(open) : value;
			if (!isControlled) setUncontrolledOpen(next);
			onOpenChange?.(next);
		},
		[isControlled, onOpenChange, open]
	);

	const arrowRef = useRef<HTMLDivElement | null>(null);

	const {
		refs,
		floatingStyles,
		middlewareData,
		context,
		placement: actualPlacement
	} = useFloating({
		open,
		onOpenChange: setOpen,
		placement,
		strategy,
		middleware: [
			offset(POPOVER_ANCHOR_GAP_PX),
			flip({ padding: POPOVER_VIEWPORT_PADDING }),
			shift({ padding: POPOVER_VIEWPORT_PADDING, crossAxis: modal }),
			floatingSize({
				padding: POPOVER_VIEWPORT_PADDING,
				apply({ availableWidth, availableHeight, elements }) {
					applyPopoverAvailableSize({ availableWidth, availableHeight, floating: elements.floating });
				}
			}),
			// eslint-disable-next-line react-hooks/refs
			arrow({ element: arrowRef.current })
		],
		whileElementsMounted: autoUpdate
	});

	return (
		<PopoverContext.Provider
			value={{
				open,
				setOpen,
				refs,
				floatingStyles,
				placement: actualPlacement,
				middlewareData,
				arrowRef,
				contentId,
				modal,
				context
			}}>
			{children}
		</PopoverContext.Provider>
	);
}

/**
 * Композиционное API:
 * <Popover>
 *   <Popover.Trigger />
 *   <Popover.Content />
 * </Popover>
 */
Popover.Trigger = PopoverTrigger;
Popover.Content = PopoverContent;
