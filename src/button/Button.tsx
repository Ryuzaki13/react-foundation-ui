import React, { Children, type Ref } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

import { FloatingPopover } from "../popover";
import { type UiAppearance, type UiSize, type UiTone } from "../types";
import uiStyles from "../ui.module.scss";
import { getUiAppearanceClassName, getUiToneClassName, resolveUiScheme } from "../uiClasses";

import styles from "./Button.module.scss";

export type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
	tone?: UiTone;
	appearance?: UiAppearance;

	/** Ширина по общей шкале UI; без значения сохраняется прежняя геометрия кнопки. */
	size?: UiSize;

	icon?: React.ReactNode;
	iconEnd?: boolean;

	/**
	 * По умолчанию делаем безопасное поведение в формах.
	 */
	type?: "button" | "submit" | "reset";
};

/**
 * Базовая кнопка дизайн-системы для пользовательских действий.
 * Поддерживает состояния, tone + appearance, иконки и безопасный `type="button"` по умолчанию.
 */
export function Button({
	ref,
	children,
	disabled,
	className,
	icon,
	iconEnd,
	title,
	tone,
	appearance,
	size,
	type = "button",
	"aria-label": ariaLabel,
	...props
}: ButtonProps & { ref?: Ref<HTMLButtonElement> }) {
	const hasChildren = Children.count(children) > 0;
	const hasIcon = !!icon;
	const iconOnly = hasIcon && !hasChildren;
	const scheme = resolveUiScheme({ tone, appearance });

	// Если кнопка только с иконкой, нужен aria-label или title.
	const computedAriaLabel = iconOnly ? (ariaLabel ?? title) : ariaLabel;

	// Firefox при перезагрузке может восстановить прежний disabled до гидрации.
	// Для управляемой кнопки autocomplete="off" сохраняет состояние из серверного HTML.
	const nativeProps = disabled === undefined ? props : { ...props, autoComplete: "off" };

	const button = (
		<button
			{...nativeProps}
			ref={ref}
			type={type}
			disabled={disabled}
			aria-label={computedAriaLabel}
			className={cn(
				uiStyles.uiElement,
				uiStyles.uiControl,
				size && uiStyles.uiSizable,
				size && uiStyles[size],
				styles.button,
				getUiToneClassName(scheme.tone),
				getUiAppearanceClassName(scheme.appearance),
				iconOnly && styles.iconOnly,
				className
			)}>
			<span className={cn(styles.buttonInner, hasIcon && styles.hasIcon)}>
				{icon && !iconEnd && (
					<span aria-hidden="true" className={styles.buttonIcon}>
						{icon}
					</span>
				)}

				{hasChildren && <span className="textOverflow">{children}</span>}

				{icon && iconEnd && (
					<span aria-hidden="true" className={styles.buttonIcon}>
						{icon}
					</span>
				)}
			</span>
		</button>
	);

	if (!title) return button;

	return (
		<FloatingPopover asChild placement="bottom" tooltip content={<>{title}</>}>
			{button}
		</FloatingPopover>
	);
}
