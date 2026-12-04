import { type PropsWithChildren } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

export type GridListToolbarProps = PropsWithChildren & {
	/** HTML id существующего контейнера верхней панели. */
	readonly id?: string;
	readonly className?: string;
};

/** Панель вне прокрутки не сжимается при большом виртуальном источнике. */
export function GridListToolbar({ id, className, children }: GridListToolbarProps) {
	return (
		<div id={id} className={cn("flex0", className)}>
			{children}
		</div>
	);
}
