import { type Meta, type StoryObj } from "@storybook/react-vite";
import { Check, FileText } from "lucide-react";

import { Option, OptionButton } from "../index";

const meta = {
	title: "UI/Option",
	component: Option,
	args: { tone: "error" },
	argTypes: {
		tone: { control: "select", options: ["neutral", "accent", "info", "success", "warning", "error"] }
	},
	parameters: { atomicCanvas: true, layout: "centered", controls: { include: ["tone"] } }
} satisfies Meta<typeof Option>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ToneStates: Story = {
	name: "Тон и состояния",
	render: ({ tone }) => (
		<div>
			<Option>
				<OptionButton icon={<FileText />} text="Без тона" />
			</Option>
			<Option tone={tone}>
				<OptionButton icon={<FileText />} text="С тоном" />
			</Option>
			<Option tone={tone} active>
				<OptionButton icon={<FileText />} text="Активная" />
			</Option>
			<Option tone={tone} selected>
				<OptionButton icon={<Check />} text="Выбранная" />
			</Option>
			<Option tone={tone} disabled>
				<OptionButton icon={<FileText />} text="Недоступная" disabled />
			</Option>
			<Option tone={tone} selected disabled>
				<OptionButton icon={<Check />} text="Выбранная и недоступная" disabled />
			</Option>
		</div>
	)
};
