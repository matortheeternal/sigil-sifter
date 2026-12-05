import { ActivationCost } from 'mana-scribe';

const symbolToken = /\{[^{}]+}/g;
const phyrexianTypes = new Set([
    'phyrexian', 'coloredPhyrexianMana', 'colorlessPhyrexianMana', 'hybridPhyrexianMana'
]);

export function costSymbols(manaCost) {
    return manaCost?.symbols ?? [];
}

export function textSymbols(text) {
    const symbols = [];
    for (const [token] of text.matchAll(symbolToken))
        symbols.push(...ActivationCost.parse(token).symbols);
    return symbols;
}

export function isPhyrexian(symbol) {
    return phyrexianTypes.has(symbol.type);
}

export function isPawprint(symbol) {
    return symbol.type === 'pawprint';
}
