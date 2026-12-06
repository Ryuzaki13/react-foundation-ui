import { vi } from "vitest";

type TableIntersectionObserverInstallation = {
	readonly instances: readonly TableIntersectionObserver[];
	readonly emit: (isIntersecting: boolean) => void;
};

/** Управляемая внешняя browser boundary: тест задаёт только факт пересечения, не поведение таблицы. */
class TableIntersectionObserver implements IntersectionObserver {
	readonly root: Element | Document | null;
	readonly rootMargin: string;
	readonly scrollMargin = "0px";
	readonly thresholds: readonly number[];
	readonly targets = new Set<Element>();

	constructor(
		private readonly callback: IntersectionObserverCallback,
		options: IntersectionObserverInit = {}
	) {
		this.root = options.root ?? null;
		this.rootMargin = options.rootMargin ?? "0px";
		this.thresholds = typeof options.threshold === "number" ? [options.threshold] : (options.threshold ?? [0]);
	}

	observe(target: Element): void {
		this.targets.add(target);
	}

	unobserve(target: Element): void {
		this.targets.delete(target);
	}

	disconnect(): void {
		this.targets.clear();
	}

	takeRecords(): IntersectionObserverEntry[] {
		return [];
	}

	emit(isIntersecting: boolean): void {
		const entries = Array.from(this.targets, (target): IntersectionObserverEntry => ({
			target,
			isIntersecting,
			intersectionRatio: isIntersecting ? 1 : 0,
			boundingClientRect: target.getBoundingClientRect(),
			intersectionRect: target.getBoundingClientRect(),
			rootBounds: null,
			time: 0
		}));

		if (entries.length > 0) this.callback(entries, this);
	}
}

/** Регистрирует созданные observer, чтобы проверять подписку, cleanup и доставку browser-событий. */
export function installTableIntersectionObserver(): TableIntersectionObserverInstallation {
	const instances: TableIntersectionObserver[] = [];

	vi.stubGlobal(
		"IntersectionObserver",
		class extends TableIntersectionObserver {
			constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
				super(callback, options);
				instances.push(this);
			}
		}
	);

	return { instances, emit: (isIntersecting) => instances.forEach((instance) => instance.emit(isIntersecting)) };
}
