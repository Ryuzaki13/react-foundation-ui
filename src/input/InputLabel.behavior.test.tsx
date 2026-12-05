import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MultiSelect } from "../multi-select";
import { Select } from "../select";

import { InputText } from "./Input";

/** В jsdom проверяются доступность и ввод; отсутствие места под подписью проверяется в собранном UI. */
describe("визуально скрытая подпись поля", () => {
	it("сохраняет имена, описания и фокус настоящих input/select/multi-select без передачи служебного prop в DOM", async () => {
		const user = userEvent.setup();
		const onTextChange = vi.fn();
		const { container } = render(
			<>
				<InputText
					label="Текстовое поле"
					labelVisuallyHidden
					description="Описание текста"
					value="Исходное значение"
					onChange={onTextChange}
				/>
				<Select
					label="Одиночный выбор"
					labelVisuallyHidden
					description="Описание выбора"
					value={undefined}
					onChange={vi.fn()}
					options={["first", "second"]}
					getOptionKey={(option) => option}
					getOptionLabel={(option) => option}
				/>
				<MultiSelect
					label="Множественный выбор"
					labelVisuallyHidden
					description="Описание нескольких значений"
					value={[]}
					onChange={vi.fn()}
					options={["first", "second"]}
					getOptionKey={(option) => option}
					getOptionLabel={(option) => option}
				/>
			</>
		);

		const fields = [
			{ control: screen.getByRole("textbox", { name: "Текстовое поле" }), name: "Текстовое поле", description: "Описание текста" },
			{ control: screen.getByRole("combobox", { name: "Одиночный выбор" }), name: "Одиночный выбор", description: "Описание выбора" },
			{
				control: screen.getByRole("combobox", { name: "Множественный выбор" }),
				name: "Множественный выбор",
				description: "Описание нескольких значений"
			}
		];
		for (const { control, name, description } of fields) {
			// Эта связь, а не placeholder, даёт полю доступное имя.
			expect(screen.getByLabelText(name)).toBe(control);
			const descriptionIds = control.getAttribute("aria-describedby")?.split(" ") ?? [];
			expect(descriptionIds.map((id) => document.getElementById(id)?.textContent)).toContain(description);
		}

		await user.tab();
		expect(document.activeElement).toBe(fields[0].control);
		await user.keyboard("{End}!");
		expect(onTextChange).toHaveBeenLastCalledWith("Исходное значение!");
		expect(container.querySelector("[labelvisuallyhidden]")).toBeNull();
	});
});
