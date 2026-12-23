/**
 * Renders a value as text for display. A string is in single quotes, unescaped. An array is its
 * items rendered the same way, in brackets. Any other object is JSON.
 */
export const render_value_to_string = (value: unknown): string => {
	if (value === null) return 'null';
	if (value === undefined) return 'undefined';
	const type = typeof value;
	if (type === 'string') return `'${value}'`; // eslint-disable-line @typescript-eslint/no-base-to-string
	if (type === 'number' || type === 'boolean') return value + ''; // eslint-disable-line @typescript-eslint/no-base-to-string
	if (Array.isArray(value)) return `[${value.map(render_value_to_string).join(', ')}]`;
	if (type === 'object') return JSON.stringify(value);
	return value + ''; // eslint-disable-line @typescript-eslint/no-base-to-string
};

/**
 * Strips the whitespace prefix that a multi-line source excerpt shares across
 * its continuation lines, so a value broken over several source lines renders
 * without its file's indentation. Line endings normalize to `\n`, and
 * whitespace-only lines become empty.
 *
 * @param text - the verbatim source text, its first line already trimmed
 */
export const dedent_continuation_lines = (text: string): string => {
	const lines = text.split(/\r?\n/);
	if (lines.length === 1) return text;
	// svelte-docinfo trims the excerpt, so the first line's original column is
	// lost — it stays as-is, and only the continuation lines are compared
	let prefix: string | undefined;
	for (let i = 1; i < lines.length; i++) {
		const line = lines[i]!;
		if (!line.trim()) continue;
		const leading = /^[ \t]*/.exec(line)![0];
		if (prefix === undefined) {
			prefix = leading;
		} else {
			let j = 0;
			while (j < prefix.length && j < leading.length && prefix[j] === leading[j]) j++;
			prefix = prefix.slice(0, j);
		}
	}
	const width = prefix?.length ?? 0;
	return lines.map((line, i) => (i === 0 ? line : line.trim() ? line.slice(width) : '')).join('\n');
};

/**
 * Creates an id for an element made in the browser. Not for one the server
 * renders too, which takes `$props.id()` so the two match.
 *
 * @param prefix - what the id names, like `tooltip`
 */
export const create_client_id = (prefix: string): string =>
	`${prefix}-${Math.random().toString(36).substring(2)}`;
