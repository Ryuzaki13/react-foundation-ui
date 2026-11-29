import { render, screen } from "@testing-library/react";
import { compileAsync } from "sass-embedded";
import { afterAll, beforeAll, expect, it } from "vitest";

import { TextSeparator, UiText } from "./index";

const stylesheet = document.createElement("style");

beforeAll(async () => {
	stylesheet.textContent = (await compileAsync("styles/foundation.scss")).css;
	document.head.append(stylesheet);
});

afterAll(() => stylesheet.remove());

it("разделяет слова пробелом в тексте и в доступном имени ссылки", () => {
	render(
		<UiText as="p">
			<a href="#plan">
				ИТ-21
				<TextSeparator />
				2026/2027
			</a>
		</UiText>
	);

	const link = screen.getByRole("link", { name: "ИТ-21 2026/2027" });

	expect(link.textContent).toBe("ИТ-21 2026/2027");
	expect(link.firstElementChild?.localName).toBe("span");
	expect(screen.queryByRole("separator")).toBeNull();
});
