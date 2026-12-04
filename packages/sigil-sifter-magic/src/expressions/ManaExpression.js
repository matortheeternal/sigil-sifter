import { StringExpression } from 'sigil-sifter/expressions';
import {SearchSyntaxError} from 'sigil-sifter/core';
import { ManaCost } from 'mana-scribe';
import ManaSymbolCounts from './ManaSymbolCounts.js';

export default class ManaExpression extends StringExpression {
    static parse(sifter, match, str) {
        return new this(sifter, match, str);
    }

    constructor(sifter, match, str) {
        super(sifter, match, str);
        this.searchManaCost = ManaCost.parse(this.value);
        const unparsedManaCost = this.searchManaCost.remainingStr;
        if (unparsedManaCost.length > 0)
            throw new SearchSyntaxError(
                'Failed to parse mana cost',
                unparsedManaCost
            );
        this.searchCounts = new ManaSymbolCounts(this.searchManaCost);
    }

    includes(val) {
        return this.greaterThan(val) || this.equals(val);
    }

    equals(val) {
        return new ManaSymbolCounts(val).equals(this.searchCounts);
    }

    greaterThan(val) {
        return new ManaSymbolCounts(val).greaterThan(this.searchCounts);
    }

    lessThan(val) {
        return new ManaSymbolCounts(val).lessThan(this.searchCounts);
    }
}
