import { JSX, useMemo, useState } from "react";

import { getStartOfDay, isDateRangeTuple, NullableDateRange } from "@ryuzaki13/react-foundation-lib/formatters";
import { cn } from "@ryuzaki13/react-foundation-lib/utils";
import { CalendarDaysIcon, Clock3Icon } from "lucide-react";

import { DATE_INPUT_SELECTION_MODE_DAY, DATE_PICKER_LEVEL_DAY } from "../../date-input/lib/dateInputCalendarConstants";
import { type DatePickerLevel } from "../../date-input/lib/types";
import { CalendarView } from "../../date-input/ui";
import { InputClearButton, InputControl, InputUI, useInputFieldIds } from "../../input";
import { DATE_MASK_SEGMENT_LITERAL } from "../../input-date-time/dateMaskSegmentKinds";
import { Popover } from "../../popover";
import { UiBaseProps } from "../../types";
import uiStyles from "../../ui.module.scss";
import {
	clampTimeForDay,
	isDateTimeWithinRange,
	mergeDateWithTime,
	mergeTimeIntoDate,
	normalizeDateTimeValue,
	resolvePickerBaseDate
} from "../lib";
import { DATE_TIME_INPUT_MODE_DATE_TIME, DATE_TIME_INPUT_MODE_TIME } from "../lib/dateTimeInputModes";
import { useDateTimeSegments } from "../model";

import styles from "./SingleDateTimeInput.module.scss";
import { TimePanel } from "./TimePanel";

import type { DateTimeInputMode } from "../lib";

const TIME_PANEL_PLACEMENT_RIGHT = "right";

interface BaseSingleDateTimeInputProps {
	error?: string;
	onClearError?: () => void;
	minDate?: Date;
	maxDate?: Date;
	timePanelPlacement?: "bottom" | typeof TIME_PANEL_PLACEMENT_RIGHT;
	mode?: DateTimeInputMode;
}

export interface SingleDateTimeInputProps extends BaseSingleDateTimeInputProps, UiBaseProps<Date | null> {}

/**
 * Поле выбора даты-времени со строгой сегментной маской и popover-пикером.
 */
export function SingleDateTimeInput({
	value,
	onChange,
	label,
	labelVisuallyHidden,
	description,
	placeholder,
	disabled,
	size,
	error,
	onClearError,
	minDate,
	maxDate,
	timePanelPlacement = TIME_PANEL_PLACEMENT_RIGHT,
	mode = DATE_TIME_INPUT_MODE_DATE_TIME
}: SingleDateTimeInputProps): JSX.Element {
	const normalizedValue = useMemo(() => normalizeDateTimeValue(value, mode), [mode, value]);

	const fallbackPickerDate = useMemo(() => getStartOfDay(new Date()), []);

	const [open, setOpen] = useState(false);
	const [draftValue, setDraftValue] = useState<Date | null>(normalizedValue ?? null);
	const [calendarView, setCalendarView] = useState<DatePickerLevel>(DATE_PICKER_LEVEL_DAY);
	const [pickerDate, setPickerDate] = useState<Date>(() => resolvePickerBaseDate(normalizedValue, fallbackPickerDate, mode));

	const { controlId, labelId, descriptionId, errorId, describedBy } = useInputFieldIds({
		hasLabel: label !== undefined && label !== null,
		hasDescription: !!description,
		hasError: !!error
	});

	const {
		segments,
		segmentValues,
		hasSegmentValue,
		clearSegments,
		registerRef,
		handleInput,
		handleKeyDown,
		handleFocus,
		handleContainerFocus,
		handleContainerBlur,
		focusFirstEmpty
	} = useDateTimeSegments({
		value: normalizedValue,
		onChange,
		onClearError,
		disabled,
		minDate,
		maxDate,
		mode
	});

	/**
	 * Выбирает дату в календаре и сохраняет текущее время.
	 */
	const handleCalendarSelect = (nextDate: Date | NullableDateRange) => {
		if (mode === DATE_TIME_INPUT_MODE_TIME || isDateRangeTuple(nextDate) || disabled) return;

		const baseValue = draftValue ?? normalizedValue ?? pickerDate;
		const mergedDate = mergeDateWithTime(nextDate, baseValue);
		const { hours, minutes } = clampTimeForDay(nextDate, mergedDate.getHours(), mergedDate.getMinutes(), minDate, maxDate, mode);
		const nextValue = mergeTimeIntoDate(nextDate, hours, minutes);

		if (!isDateTimeWithinRange(nextValue, minDate, maxDate, mode)) return;

		onClearError?.();
		setDraftValue(nextValue);
		setPickerDate(nextValue);
	};

	/**
	 * Выбирает время для текущего рабочего дня picker-а.
	 */
	const handleTimeChange = (hours: number, minutes: number) => {
		if (disabled) return;

		const baseDate = draftValue ?? normalizedValue ?? pickerDate;
		const clampedTime = clampTimeForDay(baseDate, hours, minutes, minDate, maxDate, mode);
		const nextValue = mergeTimeIntoDate(baseDate, clampedTime.hours, clampedTime.minutes, mode);

		if (!isDateTimeWithinRange(nextValue, minDate, maxDate, mode)) return;

		onClearError?.();
		setDraftValue(nextValue);
		setPickerDate(nextValue);
	};

	const handleOpenChange = (nextOpen: boolean) => {
		if (nextOpen) {
			setDraftValue(normalizedValue ?? null);
			setPickerDate(resolvePickerBaseDate(normalizedValue, fallbackPickerDate, mode));
		}

		setOpen(nextOpen);
	};

	const handlePopoverClose = () => {
		const prevTime = normalizedValue?.getTime() ?? null;
		const draftTime = draftValue?.getTime() ?? null;

		if (prevTime !== draftTime) {
			onChange(draftValue);
		}
	};

	const handleClear = () => {
		setOpen(false);
		clearSegments();
	};

	const canClear = hasSegmentValue || (open && draftValue !== null);
	const panelPlacementClass = timePanelPlacement === TIME_PANEL_PLACEMENT_RIGHT ? styles.timePanelPaneRight : styles.timePanelPaneBottom;
	const buttonAriaLabel = mode === DATE_TIME_INPUT_MODE_TIME ? "Открыть выбор времени" : "Открыть календарь даты и времени";
	const inputPlaceholder = placeholder ?? (mode === DATE_TIME_INPUT_MODE_TIME ? "чч:мм" : "дд.мм.гггг чч:мм");
	const pickerValue = draftValue ?? normalizedValue ?? pickerDate;

	return (
		<Popover open={open} onOpenChange={handleOpenChange}>
			<InputUI
				label={label}
				labelVisuallyHidden={labelVisuallyHidden}
				description={description}
				disabled={disabled}
				size={size}
				error={error}
				controlId={controlId}
				labelId={labelId}
				descriptionId={descriptionId}
				errorId={errorId}>
				<InputControl
					endAdornmentWidth="calc(var(--button-size) * 2)"
					endAdornment={
						<div className={uiStyles.uiToggleButtonContainer}>
							<InputClearButton
								ariaLabel={typeof label === "string" && label ? `Очистить поле «${label}»` : undefined}
								disabled={disabled || !canClear}
								onClick={handleClear}
							/>
							<Popover.Trigger>
								<button
									type="button"
									disabled={disabled}
									aria-label={buttonAriaLabel}
									aria-haspopup="dialog"
									className={uiStyles.uiToggleButton}>
									{mode === DATE_TIME_INPUT_MODE_TIME ? <Clock3Icon /> : <CalendarDaysIcon />}
								</button>
							</Popover.Trigger>
						</div>
					}>
					{({ controlClassName }) => (
						<div
							id={controlId}
							className={cn(uiStyles.uiInputControlFake, controlClassName)}
							data-disabled={disabled || undefined}
							data-invalid={error ? "" : undefined}
							role="group"
							aria-invalid={!!error || undefined}
							aria-description={inputPlaceholder}
							aria-labelledby={labelId}
							aria-describedby={describedBy}
							onFocus={handleContainerFocus}
							onBlur={handleContainerBlur}
							onClick={(event) => {
								if (event.target === event.currentTarget) {
									focusFirstEmpty();
								}
							}}>
							{segments.map((segment, index) => {
								if (segment.kind === DATE_MASK_SEGMENT_LITERAL) {
									return (
										<span key={index} className={styles.separator} data-disabled={disabled || undefined}>
											{segment.text}
										</span>
									);
								}

								return (
									<input
										key={index}
										ref={registerRef(index)}
										type="text"
										inputMode="numeric"
										className={styles.segmentInput}
										style={{ width: `${segment.length + 0.5}ch` }}
										value={segmentValues.get(index) ?? ""}
										placeholder={segment.placeholder}
										maxLength={segment.length}
										disabled={disabled}
										aria-label={segment.ariaLabel}
										autoComplete="off"
										onChange={handleInput(index)}
										onKeyDown={handleKeyDown(index)}
										onFocus={handleFocus()}
									/>
								);
							})}
						</div>
					)}
				</InputControl>
			</InputUI>

			<Popover.Content
				background="primary"
				role="dialog"
				aria-label={mode === DATE_TIME_INPUT_MODE_TIME ? "Выбор времени" : "Выбор даты и времени"}
				onClose={handlePopoverClose}>
				{mode === DATE_TIME_INPUT_MODE_TIME ? (
					<div className={styles.timeOnlyPopoverContent}>
						<TimePanel
							value={pickerValue}
							disabled={disabled}
							minDate={minDate}
							maxDate={maxDate}
							mode={mode}
							onChange={handleTimeChange}
						/>
					</div>
				) : (
					<div className={cn(styles.popoverContent, styles[timePanelPlacement])}>
						<div className={styles.calendarPane}>
							<CalendarView
								view={calendarView}
								datePickerLevel={DATE_PICKER_LEVEL_DAY}
								selectionMode={DATE_INPUT_SELECTION_MODE_DAY}
								onViewChange={setCalendarView}
								value={pickerValue}
								onChange={handleCalendarSelect}
								minDate={minDate}
								maxDate={maxDate}
								currentDate={pickerDate}
								onCurrentDateChange={setPickerDate}
							/>
						</div>

						<div className={cn(styles.timePanelPane, panelPlacementClass)}>
							<TimePanel
								value={pickerValue}
								disabled={disabled}
								minDate={minDate}
								maxDate={maxDate}
								mode={mode}
								onChange={handleTimeChange}
							/>
						</div>
					</div>
				)}
			</Popover.Content>
		</Popover>
	);
}
