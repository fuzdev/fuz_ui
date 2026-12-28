import { flushSync } from 'svelte';

import type { Tome } from '#lib/tome.ts';

/** A tome in the category `guide` with nothing related, and no component to render. */
export const create_test_tome = (slug: string, partial: Partial<Tome> = {}): Tome => ({
	slug,
	category: 'guide',
	Component: undefined as any,
	related_tomes: [],
	related_modules: [],
	related_declarations: [],
	...partial
});

/** An `IntersectionObserver` for tests that report what's in view themselves. */
export const create_intersection_observer_mock = (): {
	IntersectionObserver: typeof IntersectionObserver;
	/** The elements observed now. */
	observed: Array<Element>;
	/** Tells every connected observer whether its element is in view. */
	report: (intersecting: boolean) => void;
} => {
	const observed: Array<Element> = [];
	const reporters: Set<(intersecting: boolean) => void> = new Set();
	class IntersectionObserverMock {
		#el: Element | undefined;
		readonly #report: (intersecting: boolean) => void;
		constructor(callback: IntersectionObserverCallback) {
			this.#report = (isIntersecting) =>
				callback([{ isIntersecting } as IntersectionObserverEntry], this as any);
		}
		observe(el: Element): void {
			this.#el = el;
			observed.push(el);
			reporters.add(this.#report);
		}
		disconnect(): void {
			if (this.#el) observed.splice(observed.indexOf(this.#el), 1);
			reporters.delete(this.#report);
		}
	}
	return {
		IntersectionObserver: IntersectionObserverMock as any,
		observed,
		report: (intersecting) => {
			for (const report of reporters) report(intersecting);
			flushSync();
		}
	};
};
