import { test, assert } from 'vitest';
import { render } from 'svelte/server';

import Splitter from '#lib/Splitter.svelte';

test('a server render has the whole separator', () => {
	const { head, body } = render(Splitter, {
		props: {
			label: 'resize the list',
			size: 300.4,
			min: 200,
			max: 600,
			pane: 'after',
			orientation: 'horizontal',
			'aria-controls': 'list',
			class: 'a',
			onresize: () => assert.fail('resized on the server'),
			onpreview: () => assert.fail('previewed on the server')
		}
	});
	assert.strictEqual(head, '');
	const tag = /<div[^>]*>/.exec(body)?.[0];
	assert.ok(tag);
	for (const attribute of [
		'role="separator"',
		'tabindex="0"',
		'aria-label="resize the list"',
		'aria-orientation="horizontal"',
		'aria-controls="list"',
		'aria-valuenow="300"',
		'aria-valuemin="200"',
		'aria-valuemax="600"'
	]) {
		assert.include(tag, attribute);
	}
	assert.match(tag, /class="splitter splitter-horizontal pane-after a /);
});
