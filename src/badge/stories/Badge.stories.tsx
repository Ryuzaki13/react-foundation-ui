import { useState, type ComponentProps } from "react";

import { type Meta, type StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";

import { Badge } from "../Badge";
import { BadgeList } from "../BadgeList";

type BadgeStoryArgs = ComponentProps<typeof Badge>;

const meta = {
	title: "UI/Badge",
	component: Badge,
	args: {
		children: "Новый",
		size: "md",
		tone: "info",
		appearance: "solid"
	},
	parameters: {
		atomicCanvas: true,
		layout: "padded"
	},
	argTypes: {
		id: {
			description: "HTML-идентификатор корневой метки для ссылок и связей доступности.",
			control: "text"
		},
		children: {
			description: "Текст внутри бейджа.",
			control: "text"
		},
		size: {
			description: "Размер бейджа.",
			control: "inline-radio",
			options: ["xs", "sm", "md", "lg", "xl"]
		},
		tone: {
			description: "Цветовой тон бейджа.",
			control: "inline-radio",
			options: ["neutral", "accent", "success", "warning", "error", "info"]
		},
		appearance: {
			description:
				"Solid задаёт заливку, outline — контур, ghost — цветной контент без фона и рамки. Neutral имеет рамку или использует ghost.",
			control: "inline-radio",
			options: ["solid", "outline", "ghost"]
		},
		onRemove: {
			description: "Показывает кнопку удаления и вызывает обработчик по клику.",
			control: false
		}
	}
} satisfies Meta<BadgeStoryArgs>;

export default meta;
type Story = StoryObj<BadgeStoryArgs>;

export const Basic: Story = {
	render: function Render() {
		const [args] = useArgs<BadgeStoryArgs>();

		return <Badge {...args} />;
	}
};

export const Tones: Story = {
	render: () => (
		<BadgeList>
			<Badge tone="neutral" appearance="outline">
				Нейтральный
			</Badge>
			<Badge tone="accent" appearance="solid">
				Акцент
			</Badge>
			<Badge tone="success" appearance="solid">
				Успешно
			</Badge>
			<Badge tone="warning" appearance="solid">
				Внимание
			</Badge>
			<Badge tone="error" appearance="solid">
				Ошибка
			</Badge>
			<Badge tone="info" appearance="solid">
				Информация
			</Badge>
		</BadgeList>
	)
};

export const Appearances: Story = {
	render: () => (
		<BadgeList>
			<Badge tone="neutral" appearance="outline">
				Нейтральный
			</Badge>
			<Badge tone="accent" appearance="solid">
				Solid
			</Badge>
			<Badge tone="accent" appearance="outline">
				Outline
			</Badge>
			<Badge tone="info" appearance="ghost">
				Ghost
			</Badge>
		</BadgeList>
	)
};

/**
 * Все тоны ghost используют общую схему содержимого без фоновой подложки.
 * Нейтральный пример позволяет сравнить её с явно заданными цветными тонами.
 */
export const GhostTones: Story = {
	render: () => (
		<BadgeList>
			<Badge appearance="ghost">Нейтральный</Badge>
			<Badge tone="accent" appearance="ghost">
				Акцент
			</Badge>
			<Badge tone="success" appearance="ghost">
				Успешно
			</Badge>
			<Badge tone="warning" appearance="ghost">
				Внимание
			</Badge>
			<Badge tone="error" appearance="ghost">
				Ошибка
			</Badge>
			<Badge tone="info" appearance="ghost">
				Информация
			</Badge>
		</BadgeList>
	)
};

export const Sizes: Story = {
	render: () => (
		<BadgeList>
			<Badge size="xs">Extra Small</Badge>
			<Badge size="sm">Small</Badge>
			<Badge size="md">Medium</Badge>
			<Badge size="lg">Large</Badge>
			<Badge size="xl">Extra Large</Badge>
		</BadgeList>
	)
};

export const RemovableList: Story = {
	render: () => {
		const [items, setItems] = useState(["Фильтр A", "Фильтр B", "Фильтр C"]);

		return (
			<BadgeList>
				{items.map((item) => (
					<Badge key={item} tone="info" appearance="outline" onRemove={() => setItems((prev) => prev.filter((v) => v !== item))}>
						{item}
					</Badge>
				))}
			</BadgeList>
		);
	}
};
