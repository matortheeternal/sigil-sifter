import { readFileSync } from 'node:fs';
import { ManaCost } from 'mana-scribe';

export function decodeCard(value) {
    if (!value || typeof value !== 'object') return value;
    if (value.__type === 'ManaCost') return ManaCost.parse(value.data ?? value.symbols);
    if (Array.isArray(value)) return value.map(decodeCard);
    const entries = Object.entries(value).map(([key, item]) => [key, decodeCard(item)]);
    return Object.fromEntries(entries);
}

const fixturesUrl = new URL('./fixtures/realCards.json', import.meta.url);
export const records = JSON.parse(readFileSync(fixturesUrl, 'utf8'));

export function realCard(repo, filename) {
    const source = `${repo}/cards/${filename}.yml`;
    const record = records.find(record => record.source === source);
    if (!record) throw new Error(`Missing fixture: ${source}`);
    return decodeCard(record.data);
}
