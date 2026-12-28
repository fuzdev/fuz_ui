/** The text in the region that `announce` fills, or `undefined` before there is one. */
export const read_announced = (): string | undefined =>
	document.querySelector('.sr_only[role="status"]')?.textContent;
