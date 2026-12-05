import {
	type HTMLAttributes,
	type JSX,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState
} from "react";

import {
	findFirstEnabledIndex,
	findLastEnabledIndex,
	findNextEnabledIndex,
	handleKeyboardActivation
} from "@ryuzaki13/react-foundation-lib/utils";
import { CheckIcon } from "lucide-react";

import { Option, OptionContent } from "../option";
import { OptionContentContainer } from "../option/OptionContentContainer";
import { PickerField, PickerOptions } from "../picker";
import { UiBaseProps } from "../types";

type ListboxOption<T> = {
	value: T;
	label?: string;
	disabled?: boolean;
};

/**
 * Общие свойства Listbox берутся из UiBaseProps, чтобы подпись, состояние и
 * размер поля оставались согласованными с остальными контролами библиотеки.
 */
interface ListboxBaseProps<T>
	extends
		Omit<UiBaseProps<T>, "value" | "onChange" | "placeholder">,
		Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "value"> {
	options: ListboxOption<T>[];
	focusOnMount?: boolean;
	renderItem?: (option: ListboxOption<T>, selected: boolean, active: boolean) => ReactNode;
	getKey?: (option: ListboxOption<T>, index: number) => string;
}

// Вариант для single-select
interface ListboxSingleProps<T> extends ListboxBaseProps<T> {
	multiple?: false;
	value?: T;
	defaultValue?: T;
	onChange?: (value: T, option: ListboxOption<T>) => void;
}

// Вариант для multi-select
interface ListboxMultiProps<T> extends ListboxBaseProps<T> {
	multiple: true;
	value?: T[];
	defaultValue?: T[];
	onChange?: (value: T[], option: ListboxOption<T>) => void;
}

type ListboxProps<T> = ListboxSingleProps<T> | ListboxMultiProps<T>;

const isOptionDisabled = <T,>(option: ListboxOption<T>) => option.disabled === true;

function getInitialFocusIndex<T>(options: ListboxOption<T>[], value: T | T[] | undefined, multiple: boolean | undefined) {
	if (multiple) {
		if (Array.isArray(value) && value.length > 0) {
			const selectedIndex = options.findIndex((option) => value.includes(option.value) && !option.disabled);
			if (selectedIndex >= 0) {
				return selectedIndex;
			}
		}

		return findFirstEnabledIndex(options, isOptionDisabled);
	}

	if (value !== undefined) {
		const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
		if (selectedIndex >= 0) {
			return selectedIndex;
		}
	}

	return findFirstEnabledIndex(options, isOptionDisabled);
}

/**
 * Компонент выбора одного или нескольких элементов из списка. Поддерживает controlled API, поиск по данным и рендер кастомных опций.
 */
export function Listbox<T>(props: ListboxSingleProps<T>): JSX.Element;
export function Listbox<T>(props: ListboxMultiProps<T>): JSX.Element;
export function Listbox<T>(props: ListboxProps<T>): JSX.Element {
	const {
		value,
		defaultValue,
		multiple,
		label,
		labelVisuallyHidden,
		description,
		disabled,
		size,
		focusOnMount,
		renderItem,
		getKey,
		options,
		onChange,
		id: externalId,
		...rest
	} = props;

	const isControlled = value !== undefined;
	const [internalValue, setInternalValue] = useState<T | T[] | undefined>(defaultValue);
	const listRef = useRef<HTMLDivElement>(null);
	const [focusedIndex, setFocusedIndex] = useState(() => getInitialFocusIndex(options, value ?? defaultValue, multiple));
	/**
	 * Прокрутка нужна только после клавиатурной навигации. Это не даёт монтированию и Fast Refresh
	 * вызывать scrollIntoView, который иначе прокручивает внешнюю страницу до Listbox.
	 */
	const shouldScrollActiveOptionRef = useRef(false);

	const selectedValues = useMemo(
		() => (isControlled ? value : internalValue) ?? (multiple ? [] : null),
		[internalValue, isControlled, multiple, value]
	);
	const activeIndex = focusedIndex;

	const handleSelect = (option: ListboxOption<T>) => {
		if (disabled || option.disabled) return;

		if (multiple) {
			const arr = Array.isArray(selectedValues) ? selectedValues : [];
			const newValue = arr.includes(option.value) ? arr.filter((v) => v !== option.value) : [...arr, option.value];

			onChange?.(newValue, option);
			if (!isControlled) setInternalValue(newValue);
			return;
		}

		onChange?.(option.value, option);

		if (!isControlled) setInternalValue(option.value);
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		if (disabled) return;

		if (e.key === "ArrowDown") {
			e.preventDefault();
			shouldScrollActiveOptionRef.current = true;
			// setHoveredIndex(null);
			setFocusedIndex((index) => findNextEnabledIndex(options, index, 1, isOptionDisabled));
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			shouldScrollActiveOptionRef.current = true;
			// setHoveredIndex(null);
			setFocusedIndex((index) => findNextEnabledIndex(options, index, -1, isOptionDisabled));
		} else if (e.key === "Home") {
			e.preventDefault();
			shouldScrollActiveOptionRef.current = true;
			// setHoveredIndex(null);
			setFocusedIndex(findFirstEnabledIndex(options, isOptionDisabled));
		} else if (e.key === "End") {
			e.preventDefault();
			shouldScrollActiveOptionRef.current = true;
			// setHoveredIndex(null);
			setFocusedIndex(findLastEnabledIndex(options, isOptionDisabled));
		} else if (
			handleKeyboardActivation(e, () => {
				const activeOption = options[activeIndex];
				if (activeOption) {
					handleSelect(activeOption);
				}
			})
		) {
			return;
		}
	};

	useEffect(() => {
		if (!shouldScrollActiveOptionRef.current) return;

		shouldScrollActiveOptionRef.current = false;
		const el = listRef.current?.querySelectorAll<HTMLElement>('[role="option"]')[activeIndex];
		if (el) el.scrollIntoView({ block: "nearest" });
	}, [activeIndex]);

	useLayoutEffect(() => {
		if (focusOnMount) {
			listRef.current?.focus();
		}
	}, [focusOnMount]);

	return (
		<PickerField
			id={externalId}
			label={label}
			labelVisuallyHidden={labelVisuallyHidden}
			description={description}
			disabled={disabled}
			size={size}>
			{({ controlId: listId, labelId, describedBy }) => (
				<PickerOptions
					rootRef={listRef}
					id={listId}
					role="listbox"
					aria-multiselectable={multiple || undefined}
					aria-activedescendant={activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
					onKeyDown={handleKeyDown}
					{...rest}
					aria-labelledby={labelId ?? rest["aria-labelledby"]}
					aria-describedby={describedBy ?? rest["aria-describedby"]}
					aria-disabled={disabled || undefined}
					tabIndex={disabled ? -1 : 0}
					className={rest.className}>
					{options.map((option, index) => {
						const selected = multiple
							? Array.isArray(selectedValues) && selectedValues.includes(option.value)
							: selectedValues === option.value;
						const active = index === activeIndex;
						const optionDisabled = disabled || option.disabled || undefined;

						const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
							e.preventDefault(); // чтобы не сбрасывался фокус listbox
							if (optionDisabled) {
								return;
							}
							setFocusedIndex(index);
							handleSelect(option);
						};

						return (
							<Option
								key={getKey ? getKey(option, index) : index}
								id={`${listId}-option-${index}`}
								role="option"
								aria-selected={selected}
								aria-disabled={optionDisabled}
								disabled={optionDisabled}
								active={active}
								selected={selected}
								onMouseDown={handleMouseDown}>
								{renderItem ? (
									<OptionContentContainer>{renderItem(option, selected, active)}</OptionContentContainer>
								) : (
									<OptionContentContainer>
										<OptionContent
											icon={selected ? <CheckIcon /> : <span />}
											text={option.label ?? String(option.value)}
										/>
									</OptionContentContainer>
								)}
							</Option>
						);
					})}
				</PickerOptions>
			)}
		</PickerField>
	);
}
