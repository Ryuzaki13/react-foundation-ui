import { type AriaAttributes, type PropsWithChildren } from "react";

import { UiText } from "../text";

type StatusProps = PropsWithChildren &
	AriaAttributes & {
		/** Идентификатор параграфа с ролью status. */
		readonly id?: string;
		readonly className?: string;
	};

export function Status({ id, className, children, ...ariaAttributes }: StatusProps) {
	return (
		<UiText {...ariaAttributes} id={id} as="p" weight="bold" color="secondary" role="status" className={className}>
			{children}
		</UiText>
	);
}
