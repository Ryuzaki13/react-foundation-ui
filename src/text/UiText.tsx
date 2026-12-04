import { type AriaAttributes, type AriaRole, type CSSProperties, type ReactNode } from "react";

import { cn } from "@ryuzaki13/react-foundation-lib/utils";

export type TextSize = "xs" | "sm" | "md" | "lg" | "xl";
export type TextColor = "primary" | "secondary" | "muted" | "disabled" | "error" | "warning" | "success" | "info" | "accent";
export type TextWeight = "lighter" | "light" | "regular" | "medium" | "bold" | "bolder";
export type TextWrap = "wrap" | "noWrap";

const textColors: Record<TextColor, string> = {
	primary: "textPrimary",
	secondary: "textSecondary",
	muted: "textMuted",
	disabled: "textDisabled",
	info: "statusInfo",
	success: "statusSuccess",
	warning: "statusWarning",
	error: "statusError",
	accent: "textAccent"
};

const textSizes: Record<TextSize, string> = {
	xs: "fontSizeXs",
	sm: "fontSizeSm",
	md: "fontSizeMd",
	lg: "fontSizeLg",
	xl: "fontSizeXl"
};

const textWeights: Record<TextWeight, string> = {
	lighter: "fontLighter",
	light: "fontLight",
	regular: "fontRegular",
	medium: "fontMedium",
	bold: "fontBold",
	bolder: "fontBolder"
};

const textWraps: Record<TextWrap, string> = {
	wrap: "textWrap",
	noWrap: "textNoWrap"
};

interface UiTextProps extends AriaAttributes {
	children: ReactNode;
	/** Идентификатор выбранного HTML-элемента для ссылок и связей доступности. */
	id?: string;
	as?: "code" | "span" | "p" | "div" | "h2" | "h3" | "h4" | "h5" | "h6";
	size?: TextSize;
	color?: TextColor;
	weight?: TextWeight;
	italic?: boolean;
	uppercase?: boolean;
	wrap?: TextWrap;
	className?: string;
	style?: CSSProperties;
	role?: AriaRole;
}

/** Применяет общие классы типографики Foundation к выбранному HTML-элементу. */
export function UiText({ children, as, size, color, weight, italic, uppercase, wrap, className, ...attributes }: UiTextProps) {
	const Component = as || "span";
	const classes = cn(
		size && textSizes[size],
		weight && textWeights[weight],
		wrap && textWraps[wrap],
		italic && "fontItalic",
		uppercase && "textUppercase",
		color && textColors[color],
		className
	);

	return (
		<Component {...attributes} className={classes}>
			{children}
		</Component>
	);
}
