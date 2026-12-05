import React, { useId } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";
import { CircleIcon } from "lucide-react";

import baseStyles from "../check-box/CheckBox.module.scss";
import uiStyles from "../ui.module.scss";
import { getUiToneClassName } from "../uiClasses";
import { UI_TONE_NEUTRAL } from "../uiSchemeConstants";

import styles from "./RadioButton.module.scss";

import type { UiBaseProps } from "../types";

export interface RadioButtonProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "checked" | "value" | "onChange" | "type">, UiBaseProps<boolean> {}

/**
 * Компонент радиокнопки для выбора одного варианта.
 * Нативный `input[type="radio"]` обеспечивает взаимоисключение элементов с
 * общим `name`, а controlled API продолжает публиковать булево состояние.
 * Состояния нативного input оформляются общими selection-классами из ui.module.scss.
 */
export function RadioButton({
	label,
	labelVisuallyHidden,
	description,
	placeholder,
	disabled,
	size,
	className,
	onChange,
	value,
	id: externalId,
	...props
}: RadioButtonProps) {
	const autoId = useId();
	const id = externalId ?? autoId;
	const descriptionId = description ? `${id}-description` : undefined;
	const text = label ?? placeholder;
	const checked = value ?? false;

	return (
		<div
			className={cn(
				uiStyles.uiElement,
				size && uiStyles.uiSizable,
				size && uiStyles[size],
				disabled && uiStyles.disabled,
				className
			)}>
			<div className={baseStyles.row}>
				<div className={cn(baseStyles.wrapper, getUiToneClassName(UI_TONE_NEUTRAL))}>
					<input
						{...props}
						id={id}
						type="radio"
						checked={checked}
						disabled={disabled}
						aria-disabled={disabled}
						aria-describedby={descriptionId}
						className={cn(uiStyles.uiSelectionControl, baseStyles.input, styles.radioInput)}
						onChange={(event) => onChange?.(event.currentTarget.checked)}
					/>
					<div className={cn(uiStyles.uiSelectionIcon, baseStyles.icon)} aria-hidden="true">
						<CircleIcon />
					</div>
				</div>
				{text && (
					<label htmlFor={id} className={cn(uiStyles.uiLabel, labelVisuallyHidden && uiStyles.uiLabelVisuallyHidden)}>
						{text}
					</label>
				)}
			</div>
			{description && (
				<p id={descriptionId} className={uiStyles.uiDescription}>
					{description}
				</p>
			)}
		</div>
	);
}
