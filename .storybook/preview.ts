import "./styles.scss";

import { configureTableFormulaRegistry, createTableFormulaRegistry } from "@ryuzaki13/react-foundation-lib/formulas";

import { RootDecorator } from "./root.decorator";

import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
	tags: ["autodocs"],
	beforeAll() {
		// Storybook выступает владельцем формул, которые Table компилирует при первом рендере.
		configureTableFormulaRegistry(
			createTableFormulaRegistry([
				{
					id: "markup",
					name: "Наценка",
					description: "Разница между ценой продажи и закупки в рублях.",
					args: ["Закупка", "Продажа"],
					fn: (context) => context.num(1) - context.num(0)
				}
			])
		);
	},
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i
			}
		},
		a11y: {
			// Нарушения доступности отображаются в Storybook, но не блокируют текущий набор тестов.
			test: "todo"
		}
	},
	decorators: [RootDecorator]
};

export default preview;
