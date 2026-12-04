import React from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { Disclosure, type DisclosureProps } from "./Disclosure";
import styles from "./Disclosure.module.scss";

interface DisclosureGroupProps {
	/** HTML id общего контейнера раскрывающихся секций. */
	id?: string;
	children?:
		| (React.ReactElement<DisclosureProps, typeof Disclosure> | null | undefined | false)
		| (React.ReactElement<DisclosureProps, typeof Disclosure> | null | undefined | false)[];
	className?: string;
}

/**
 * Групповой контейнер для нескольких `Disclosure`. Помогает выстраивать последовательный список раскрывающихся секций.
 */
export function DisclosureGroup({ id, className, children }: DisclosureGroupProps) {
	return (
		<div id={id} className={cn(styles.disclosureGroup, className)}>
			{children}
		</div>
	);
}
