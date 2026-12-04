import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { Badge } from "../badge";
import { Text, UiText } from "../text";

import { Alert, AlertWithActions, LoadingMessage, Message, NoData, Notice, Status } from "./index";

/** Публичный id должен разрешать ссылку на сообщение без дополнительного контейнера или дублирования. */
it.each([
	[
		"UiText",
		"h3",
		undefined,
		(id: string) => (
			<UiText id={id} as="h3">
				Описание
			</UiText>
		)
	],
	[
		"Text",
		"h4",
		undefined,
		(id: string) => (
			<Text id={id} as="h4">
				Описание
			</Text>
		)
	],
	["Badge", "div", undefined, (id: string) => <Badge id={id}>Описание</Badge>],
	["Message", "p", undefined, (id: string) => <Message id={id}>Описание</Message>],
	["Notice", "p", undefined, (id: string) => <Notice id={id}>Описание</Notice>],
	["NoData", "p", "status", (id: string) => <NoData id={id} role="status" text="Описание" />],
	["LoadingMessage", "p", "status", (id: string) => <LoadingMessage id={id} role="status" text="Описание" />],
	["Status", "p", "status", (id: string) => <Status id={id}>Описание</Status>],
	["Alert", "p", "alert", (id: string) => <Alert id={id}>Описание</Alert>],
	["AlertWithActions", "p", "alert", (id: string) => <AlertWithActions id={id} message="Описание" />]
] as const)("%s связывает существующий смысловой элемент с aria-labelledby", (name, tagName, role, content) => {
	const id = `${name.toLowerCase()}-description`;

	render(
		<>
			{content(id)}
			<section aria-labelledby={id}>Содержимое раздела</section>
		</>
	);

	const section = screen.getByRole("region", { name: "Описание" });
	const description = document.getElementById(id);

	expect(section.getAttribute("aria-labelledby")).toBe(id);
	expect(description?.localName).toBe(tagName);
	expect(document.querySelectorAll(`[id="${id}"]`).length).toBe(1);

	if (role) {
		expect(description?.getAttribute("role")).toBe(role);
	}
});
