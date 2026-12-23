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
