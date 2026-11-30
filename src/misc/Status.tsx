import { type AriaAttributes, type PropsWithChildren } from "react";

import { UiText } from "../text";

type StatusProps = PropsWithChildren &
	AriaAttributes & {
		readonly className?: string;
	};

export function Status({ className, children, ...ariaAttributes }: StatusProps) {
	return (
		<UiText {...ariaAttributes} as="p" weight="bold" color="secondary" role="status" className={className}>
			{children}
		</UiText>
	);
}
