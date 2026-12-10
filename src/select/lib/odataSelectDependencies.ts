import { type CollectionItem } from "@ryuzaki13/react-foundation-lib/odata-service";

const DEPENDENCY_KEY_SEPARATOR = "\u0002";
const DEPENDENCY_VALUE_SEPARATOR = "\u0001";

/** Стабилизирует расчёт при новом объекте dependencies с теми же выбранными значениями. */
export function createODataSelectDependencySignature(
	codeKey: string,
	availableKeys: Record<string, unknown>,
	dependencies?: Record<string, string[]>
): string {
	const parts: string[] = [];

	for (const key of Object.keys(availableKeys).sort()) {
		if (key === codeKey) continue;

		const values = [...new Set(dependencies?.[key] ?? [])].sort();
		if (!values.length) continue;

		parts.push(`${key}:${values.join(DEPENDENCY_VALUE_SEPARATOR)}`);
	}

	return parts.join(DEPENDENCY_KEY_SEPARATOR);
}

function parseDependencySignature(signature: string): Map<string, Set<string>> {
	const dependencies = new Map<string, Set<string>>();

	for (const part of signature.split(DEPENDENCY_KEY_SEPARATOR)) {
		const separatorIndex = part.indexOf(":");
		if (separatorIndex < 0) continue;

		const key = part.slice(0, separatorIndex);
		const values = part
			.slice(separatorIndex + 1)
			.split(DEPENDENCY_VALUE_SEPARATOR)
			.filter(Boolean);

		if (key && values.length) {
			dependencies.set(key, new Set(values));
		}
	}

	return dependencies;
}

/**
 * Пересекает ограничения по исходным строкам одного справочника, затем собирает
 * коды текущего списка. Значения одного поля объединяются через ИЛИ, поля — через И.
 * Нельзя пересекать уже спроецированные коды: один код может встречаться в разных
 * строках, ни одна из которых не соответствует всем выбранным полям одновременно.
 * undefined снимает ограничение, а пустой Set сохраняет отсутствие совпадений.
 */
export function resolveODataSelectDependencyKeys(
	items: readonly CollectionItem[],
	codeKey: string,
	signature: string
): ReadonlySet<string> | undefined {
	if (!signature) return undefined;

	const dependencies = [...parseDependencySignature(signature)];
	if (!dependencies.length) return undefined;

	const matchingKeys = new Set<string>();

	for (const item of items) {
		let matches = true;

		for (const [key, values] of dependencies) {
			if (!values.has(item[key])) {
				matches = false;
				break;
			}
		}

		if (matches) matchingKeys.add(item[codeKey]);
	}

	return matchingKeys;
}
