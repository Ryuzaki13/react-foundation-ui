import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { type ModalCompositionProps } from "./modalCompositionTypes";

type ModalToolbarProps = ModalCompositionProps;

/** Непрокручиваемые команды над содержимым Modal. */
export function ModalToolbar({ id, children, className }: ModalToolbarProps) {
	return (
		<div id={id} className={cn("bgSecondary paddingMd borderBottom", className)}>
			{children}
		</div>
	);
}
ModalToolbar.displayName = "Modal.Toolbar";
