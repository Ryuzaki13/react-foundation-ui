import { type HTMLAttributes, type Ref } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { type UiTone } from "../types";
import uiStyles from "../ui.module.scss";
import { getUiToneClassName } from "../uiClasses";

export interface OptionProps extends HTMLAttributes<HTMLDivElement> {
	ref?: Ref<HTMLDivElement>;
	/** Тон текста и иконки обычной строки. Выбор и недоступность задают собственные цвета. */
	tone?: UiTone;
	active?: boolean;
	selected?: boolean;
	disabled?: boolean;
}

/**
 * Общая внешняя оболочка опции. Она владеет фоном и состояниями строки. Если
 * Option участвует в composite-виджете, интерактивное действие принадлежит самой
 * строке, а внутри остаётся только неинтерактивное содержимое.
 */
export function Option({ ref, tone, active, selected, disabled, className, ...props }: OptionProps) {
	return (
		<div
			{...props}
			ref={ref}
			aria-disabled={props["aria-disabled"] ?? (disabled || undefined)}
			className={cn(
				uiStyles.uiPopupOption,
				tone && uiStyles.uiOptionWithTone,
				tone && getUiToneClassName(tone),
				active && uiStyles.uiPopupOptionActive,
				selected && uiStyles.selected,
				disabled && uiStyles.disabled,
				className
			)}
		/>
	);
}
