import { readPreference, savePreference } from './storage';

export function getVisits() {
	return new Set((readPreference('visited') ?? '').split(' ').filter(Boolean));
}

export function saveVisit(id: string) {
	savePreference('visited', [...getVisits().add(id)].join(' '));
}
