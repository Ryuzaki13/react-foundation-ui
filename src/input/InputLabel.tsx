import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { type UiBaseProps } from "../types";
import uiStyles from "../ui.module.scss";

type InputLabelProps = Pick<UiBaseProps<never>, "label" | "labelVisuallyHidden"> & {
	controlId?: string;
	labelId?: string;
};

/** Скрывается весь label: подпись сохраняет доступность, но не оставляет отступы пустого элемента. */
export function InputLabel({ label, labelVisuallyHidden, controlId, labelId }: InputLabelProps) {
	return (
		<label id={labelId} htmlFor={controlId} className={cn(uiStyles.uiLabel, labelVisuallyHidden && uiStyles.uiLabelVisuallyHidden)}>
			{label}
		</label>
	);
}
