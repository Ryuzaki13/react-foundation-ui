import { fireEvent, render } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { RadioGroup } from "./index";

it("назначает id группе и опции без потери подписей, значений и клавиатурного выбора", () => {
	const onChange = vi.fn();
	const view = render(
		<RadioGroup id="delivery" label="Доставка" description="Выберите способ" onChange={onChange}>
			<RadioGroup.Option id="delivery-first" value="first" label="Первый" />
			<RadioGroup.Option value="second" label="Второй" />
		</RadioGroup>
	);
	const group = view.getByRole("radiogroup", { name: "Доставка" });
	const first = view.getByRole("radio", { name: "Первый" });
	const second = view.getByRole("radio", { name: "Второй" });
	const descriptionId = group.getAttribute("aria-describedby");

	expect(document.getElementById("delivery")).toBe(group);
	expect(document.querySelectorAll("#delivery")).toHaveLength(1);
	expect(document.getElementById("delivery-first")).toBe(first);
	expect(second.id).not.toBe("");
	expect(descriptionId && document.getElementById(descriptionId)?.textContent).toBe("Выберите способ");
	expect(first.tabIndex).toBe(0);

	first.focus();
	fireEvent.keyDown(first, { key: "ArrowRight" });

	expect(document.activeElement).toBe(second);
	expect(onChange).toHaveBeenCalledExactlyOnceWith("second");
});
