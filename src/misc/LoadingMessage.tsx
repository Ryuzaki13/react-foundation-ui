import { type AriaAttributes, type AriaRole, type ReactNode } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { GridContainer } from "../grid";

import styles from "./LoadingMessage.module.scss";
import { Message } from "./Message";

type LoadingMessageProps = Readonly<{
	/** Идентификатор параграфа сообщения, включая его брендовый знак при наличии. */
	id?: string;
	className?: string;
	/** Готовый брендовый знак, которым host-проект при необходимости дополняет сообщение о загрузке. */
	logo?: ReactNode;
	text?: string;
	role?: AriaRole;
}> &
	AriaAttributes;

export function LoadingMessage({ id, className, logo, text, ...ariaAttributes }: LoadingMessageProps) {
	return (
		<Message id={id} className={cn(styles.componentLoader, logo ? undefined : "skeletonLine", className)} {...ariaAttributes}>
			<GridContainer as="span" justify="center" justifyContent="center">
				{logo}
				{text || "Загрузка..."}
			</GridContainer>
		</Message>
	);
}
