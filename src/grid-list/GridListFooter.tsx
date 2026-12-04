import { type PropsWithChildren } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

export type GridListFooterProps = PropsWithChildren & {
	/** HTML id существующего контейнера нижней панели. */
	readonly id?: string;
	readonly className?: string;
};

/** Итоги и внешние действия не входят в измеряемые ряды сетки. */
export function GridListFooter({ id, className, children }: GridListFooterProps) {
	return (
		<div id={id} className={cn("flex0", className)}>
			{children}
		</div>
	);
}
