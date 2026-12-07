import { useState, type ComponentProps } from "react";

import { type Placement } from "@floating-ui/react";
import { type Meta, type StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { Button } from "../../button/Button";
import { createControlledStoryRender } from "../../development/storybook/createControlledStoryRender";
import { GridContainer } from "../../grid";
import { Input } from "../../input/Input";
import { ModalManagerProvider } from "../../modal";
import { Popover, type PopoverProps } from "../components/Popover";
import { type PopoverContentProps } from "../components/PopoverContent";
import { type PopoverTriggerProps } from "../components/PopoverTrigger";
import { FloatingPopover } from "../FloatingPopover";

import { BlockingPopoverContent } from "./BlockingPopoverContent";

const placements = [
	"top",
	"top-start",
	"top-end",
	"right",
	"right-start",
	"right-end",
	"bottom",
	"bottom-start",
	"bottom-end",
	"left",
	"left-start",
	"left-end"
] as const satisfies readonly Placement[];

type PopoverStoryArgs = PopoverProps &
	Pick<PopoverContentProps, "onClose" | "closeOnOutside" | "closeOnEscape" | "disableOutsideClick" | "background"> &
	Pick<PopoverTriggerProps, "passive">;

const meta = {
	title: "UI/Popover",
	component: Popover,
	args: {
		children: null,
		placement: "bottom",
		strategy: "absolute",
		modal: false,
		open: false,
		defaultOpen: false,
		onOpenChange: fn<(open: boolean) => void>(),
		onClose: fn(),
		closeOnOutside: true,
		closeOnEscape: true,
		disableOutsideClick: false,
		background: "secondary"
	},
	parameters: {
		atomicCanvas: true,
		layout: "centered"
	},
	argTypes: {
		children: {
			description: "Композиция из `Popover.Trigger` и `Popover.Content`.",
			control: false
		},
		placement: {
			description: "Предпочтительное положение панели относительно trigger.",
			control: "select",
			options: placements
		},
		modal: {
			description: "Блокирует фон общим backdrop, сохраняя положение возле trigger.",
			control: "boolean"
		},
		strategy: {
			description: "Система координат Floating UI.",
			control: "inline-radio",
			options: ["absolute", "fixed"]
		},
		open: {
			description: "Контролируемая видимость popover.",
			control: "boolean"
		},
		defaultOpen: {
			description: "Начальная видимость в uncontrolled-режиме.",
			control: "boolean"
		},
		onOpenChange: {
			description: "Вызывается при открытии и закрытии popover.",
			control: false
		},
		passive: {
			description: "Оставляет trigger пассивным: он получает reference, но не переключает popover по клику.",
			control: "boolean"
		},
		onClose: {
			description: "Вызывается после закрытия Content через Escape, клик снаружи или `setClose`.",
			control: false
		},
		closeOnOutside: {
			description: "Закрывает Content по клику снаружи.",
			control: "boolean"
		},
		closeOnEscape: {
			description: "Закрывает Content по клавише Escape.",
			control: "boolean"
		},
		disableOutsideClick: {
			description: "Игнорирует клики снаружи Content.",
			control: "boolean"
		},
		background: {
			description: "Тема фона Content.",
			control: "inline-radio",
			options: ["primary", "secondary"]
		}
	}
} satisfies Meta<PopoverStoryArgs>;

export default meta;
type Story = StoryObj<PopoverStoryArgs>;

interface PopoverStoryCanvasProps {
	args: PopoverStoryArgs;
	updateArgs: (newArgs: Partial<PopoverStoryArgs>) => void;
	trigger: (open: boolean) => PopoverTriggerProps["children"];
	children: PopoverContentProps["children"];
	contentSemantics?: Pick<ComponentProps<typeof Popover.Content>, "role" | "aria-label" | "aria-labelledby" | "aria-describedby">;
}

function PopoverStoryCanvas({ args, updateArgs, trigger, children, contentSemantics }: PopoverStoryCanvasProps) {
	const onOpenChange = (open: boolean) => {
		args.onOpenChange?.(open);
		updateArgs({ open });
	};

	return (
		<Popover
			placement={args.placement}
			strategy={args.strategy}
			modal={args.modal}
			open={args.open}
			defaultOpen={args.defaultOpen}
			onOpenChange={onOpenChange}>
			<Popover.Trigger passive={args.passive}>{trigger(args.open === true)}</Popover.Trigger>
			<Popover.Content
				onClose={() => args.onClose?.()}
				closeOnOutside={args.closeOnOutside}
				closeOnEscape={args.closeOnEscape}
				disableOutsideClick={args.disableOutsideClick}
				background={args.background}
				{...contentSemantics}>
				{children}
			</Popover.Content>
		</Popover>
	);
}

function createPopoverStoryRender(trigger: PopoverStoryCanvasProps["trigger"], children: PopoverStoryCanvasProps["children"]) {
	return createControlledStoryRender<PopoverStoryArgs>((args, updateArgs) => (
		<PopoverStoryCanvas args={args} updateArgs={updateArgs} trigger={trigger} children={children} />
	));
}

function InteractivePopoverStoryCanvas({ args, updateArgs }: Pick<PopoverStoryCanvasProps, "args" | "updateArgs">) {
	const [name, setName] = useState("");

	return (
		<PopoverStoryCanvas
			args={args}
			updateArgs={updateArgs}
			trigger={() => <button type="button">Форма</button>}
			contentSemantics={{ role: "dialog", "aria-label": "Форма имени" }}
			children={(ctx) => (
				<form
					onSubmit={(event) => {
						event.preventDefault();
						ctx.setClose();
					}}
					style={{ display: "flex", flexDirection: "column", gap: 8, padding: 12, width: 180 }}>
					<Input label="Имя" placeholder="Введите имя" value={name} onChange={setName} />
					<Button>Отправить</Button>
				</form>
			)}
		/>
	);
}

export const Default: Story = {
	render: createPopoverStoryRender(
		() => <button type="button">Открыть</button>,
		(ctx) => (
			<div style={{ padding: 12, maxWidth: 160 }}>
				<p>Пример простого поповера</p>
				<button type="button" onClick={ctx.setClose}>
					Закрыть
				</button>
			</div>
		)
	)
};

export const Controlled: Story = {
	render: createPopoverStoryRender(
		(open) => <button type="button">{open ? "Закрыть" : "Открыть"}</button>,
		<div style={{ padding: 12 }}>Контролируемый режим</div>
	)
};

export const Opened: Story = {
	args: {
		open: true
	},
	render: createPopoverStoryRender(
		() => <button type="button">Открыть</button>,
		<div style={{ padding: 12 }}>Открытый немодальный popover</div>
	)
};

export const AnchorPlacement: Story = {
	render: function Render() {
		const [args, updateArgs] = useArgs<PopoverStoryArgs>();
		const onOpenChange = (open: boolean, placement: Placement) => {
			args.onOpenChange?.(open);
			updateArgs(open ? { open: true, placement } : { open: false });
		};

		return (
			<div style={{ display: "flex", gap: 32, flexWrap: "wrap", justifyContent: "center" }}>
				{placements.map((placement) => (
					<Popover
						key={placement}
						placement={placement}
						open={args.open === true && args.placement === placement}
						defaultOpen={args.defaultOpen}
						onOpenChange={(open) => onOpenChange(open, placement)}>
						<Popover.Trigger passive={args.passive}>
							<button type="button">{placement}</button>
						</Popover.Trigger>
						<Popover.Content
							onClose={() => args.onClose?.()}
							closeOnOutside={args.closeOnOutside}
							closeOnEscape={args.closeOnEscape}
							disableOutsideClick={args.disableOutsideClick}
							background={args.background}>
							<div style={{ padding: 8 }}>{placement}</div>
						</Popover.Content>
					</Popover>
				))}
			</div>
		);
	}
};

export const WithInteractiveContent: Story = {
	args: {
		open: true
	},
	render: createControlledStoryRender<PopoverStoryArgs>((args, updateArgs) => (
		<InteractivePopoverStoryCanvas args={args} updateArgs={updateArgs} />
	))
};

export const Tooltip: Story = {
	render: function Render() {
		return (
			<FloatingPopover tooltip content="Дополнительное описание действия">
				<button type="button">Навести или сфокусировать</button>
			</FloatingPopover>
		);
	}
};

/**
 * Сравнение сохраняет одинаковую ширину ячеек: наличие подсказки не должно
 * добавлять промежуточный grid-элемент ни у обычной, ни у disabled-кнопки.
 */
export const TooltipAsChild: Story = {
	parameters: { layout: "padded" },
	render: function Render() {
		return (
			<GridContainer data-testid="tooltip-grid" templateColumns="minmax(0, 1fr)" gap="md" style={{ width: "min(20em, 100%)" }}>
				<Button data-testid="plain-grid-button">Обычная кнопка</Button>
				<Button data-testid="title-grid-button" title="Подсказка кнопки в grid">
					Кнопка с подсказкой
				</Button>
				<Button data-testid="disabled-grid-button" disabled title="Действие пока недоступно">
					Недоступная кнопка
				</Button>
				<FloatingPopover asChild tooltip content="Якорем служит сам дочерний Button">
					<Button data-testid="as-child-grid-button">Явный asChild</Button>
				</FloatingPopover>
			</GridContainer>
		);
	}
};

/** Блокировка остаётся у общего UI-слоя, содержимое и размер задаёт потребитель. */
export const Blocking: Story = {
	args: { modal: true, strategy: "fixed", closeOnOutside: false },
	decorators: [
		(story) => {
			const Story = story;

			return (
				<ModalManagerProvider>
					<Story />
				</ModalManagerProvider>
			);
		}
	],
	render: createControlledStoryRender<PopoverStoryArgs>((args, updateArgs) => (
		<PopoverStoryCanvas
			args={args}
			updateArgs={updateArgs}
			trigger={() => <button type="button">Настроить запись</button>}
			contentSemantics={{ role: "dialog", "aria-label": "Настройка записи" }}
			children={({ setClose }) => <BlockingPopoverContent onClose={setClose} />}
		/>
	))
};
