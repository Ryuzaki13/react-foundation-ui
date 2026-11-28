import { render, screen } from "@testing-library/react";
import { compileAsync } from "sass-embedded";
import { expect, it } from "vitest";

import { Text, UiText } from "./index";

it("экспортирует один компонент под именами UiText и Text", () => {
	expect(UiText).toBe(Text);
});

it("совмещает начертание, регистр и перенос из общей типографики Foundation", async () => {
	const stylesheet = document.createElement("style");
	stylesheet.textContent = (await compileAsync("styles/foundation.scss")).css;
	document.head.append(stylesheet);

	try {
		render(
			<UiText as="p" weight="bolder" wrap="noWrap" italic uppercase>
				Примечание
			</UiText>
		);

		const style = getComputedStyle(screen.getByRole("paragraph"));

		expect(style.fontWeight).toBe("900");
		expect(style.fontStyle).toBe("italic");
		expect(style.textTransform).toBe("uppercase");
		expect(style.whiteSpace).toBe("nowrap");
	} finally {
		stylesheet.remove();
	}
});
