const GENERIC_TYPES = ['genericMana', 'infiniteMana'];
const GENERIC_KEY = 'generic';

function symbolKey(symbol) {
    return GENERIC_TYPES.includes(symbol.type) ? GENERIC_KEY : symbol.toString();
}

function symbolWeight(symbol) {
    return GENERIC_TYPES.includes(symbol.type) ? symbol.cmcValue : 1;
}

export default class ManaSymbolCounts {
    constructor(manaCost) {
        this.counts = new Map();
        for (const symbol of manaCost.symbols)
            this.add(symbolKey(symbol), symbolWeight(symbol));
    }

    add(key, amount) {
        this.counts.set(key, this.count(key) + amount);
    }

    count(key) {
        return this.counts.get(key) ?? 0;
    }

    containsAll(other) {
        for (const [key, count] of other.counts) {
            if (!this.counts.has(key) || this.count(key) < count) return false;
        }
        return true;
    }

    equals(other) {
        return this.containsAll(other) && other.containsAll(this);
    }

    greaterThan(other) {
        return this.containsAll(other) && !other.containsAll(this);
    }

    lessThan(other) {
        return other.greaterThan(this);
    }
}
