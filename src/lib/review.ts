import { readPreference } from './storage';

type Review = 'off' | 'on' | 'revealed';

/** Se lee la preferencia y no `data-review`, que también cambia al ver una sola solución. */
export const isReviewing = () => readPreference('review') !== 'off';

export function setReview(review: Review) {
	const { dataset } = document.documentElement;

	if (dataset.review === review) {
		return;
	}

	dataset.review = review;
	document
		.querySelector('[data-reveal]')
		?.setAttribute('aria-expanded', String(review === 'revealed'));
	document.dispatchEvent(new Event('reviewchange'));
}
