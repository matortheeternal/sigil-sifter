import Sifter from 'sigil-sifter';
import Magic from '@sigil-sifter/magic';
import CardMagicianMagic from '@sigil-sifter/magic-cm';

describe('Custom colors', () => {
    let sifter;
    let customColors;
    const orange = { front: { colors: [{ char: 'o' }] }, producedMana: ['O'], tags: [] };
    const white = { front: { colors: [{ char: 'w' }] }, producedMana: ['W'], tags: [] };
    const both = {
        front: { colors: [{ char: 'w' }, { char: 'o' }] }, producedMana: [], tags: []
    };
    const search = query => sifter.filter([orange, white, both], query);

    beforeAll(() => {
        sifter = new Sifter();
        Magic(sifter, undefined, { customColors: () => customColors });
        CardMagicianMagic(sifter);
    });

    beforeEach(() => {
        customColors = [{ id: 'O', name: 'Orange (Bright)' }];
    });

    it('matches custom color characters', () => {
        expect(search('c=o')).toEqual([orange]);
        expect(search('c:wo')).toEqual([both]);
        expect(search('produces:o')).toEqual([orange]);
    });

    it('matches custom color names, escaping their pattern characters', () => {
        expect(search('c="orange (bright)"')).toEqual([orange]);
    });

    it('reads custom colors when a query is parsed', () => {
        customColors = [];
        expect(() => search('c=o')).toThrow();
    });
});
