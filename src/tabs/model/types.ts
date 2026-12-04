import { type ReactNode } from "react";

import { UiPanelTone } from "../../types";

import {
	type TABS_ACTIVATION_AUTOMATIC,
	type TABS_ACTIVATION_MANUAL,
	type TABS_MOUNT_KEEP_MOUNTED,
	type TABS_MOUNT_LAZY,
	type TABS_MOUNT_UNMOUNT,
	type TABS_ORIENTATION_HORIZONTAL,
	type TABS_ORIENTATION_VERTICAL
} from "./tabsConstants";

/**
 * Направление списка вкладок.
 */
export type TabsOrientation = typeof TABS_ORIENTATION_HORIZONTAL | typeof TABS_ORIENTATION_VERTICAL;

/**
 * Режим клавиатурной активации вкладок.
 */
export type TabsActivationMode = typeof TABS_ACTIVATION_AUTOMATIC | typeof TABS_ACTIVATION_MANUAL;

/**
 * Стратегия монтирования панелей вкладок.
 */
export type TabsMountStrategy = typeof TABS_MOUNT_UNMOUNT | typeof TABS_MOUNT_LAZY | typeof TABS_MOUNT_KEEP_MOUNTED;

/**
 * Базовое описание вкладки для управления состоянием и доступностью.
 */
export interface TabsDescriptor {
	id: string;
	title: ReactNode;
	disabled?: boolean;
}

/**
 * Общие пропсы поведения для визуальных оболочек tabs-компонентов.
 */
export interface TabsCommonProps {
	/** DOM-id корневого контейнера; id вкладок остаются ключами выбора. */
	id?: string;
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	orientation?: TabsOrientation;
	activationMode?: TabsActivationMode;
	mountStrategy?: TabsMountStrategy;
	loop?: boolean;
	tone?: UiPanelTone;
	clean?: boolean;
	className?: string;
	"aria-label"?: string;
	"aria-labelledby"?: string;
}

/**
 * Элемент данных для простого сценария `TabsBox`.
 */
export interface TabsBoxItem extends TabsDescriptor {
	content: ReactNode;
}

/**
 * Публичный API для простого items-based сценария tabs.
 */
export interface TabsBoxProps extends TabsCommonProps {
	items: TabsBoxItem[];
	isLoading?: boolean;
	loadingText?: string;
}

/**
 * Пропсы секций compound-режима `TabsLayout`.
 */
export interface TabsLayoutSectionProps {
	/** DOM-id существующей области секции активной панели. */
	id?: string;
	children: ReactNode;
	className?: string;
}

/**
 * Описание одной вкладки в compound-режиме `TabsLayout`.
 */
export interface TabsLayoutTabProps extends TabsDescriptor {
	children: ReactNode;
}

/**
 * Публичный API для compound-сценария `TabsLayout`.
 */
export interface TabsLayoutProps extends TabsCommonProps {
	children: ReactNode;
}
