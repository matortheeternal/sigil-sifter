import Sifter from 'sigil-sifter';
import Magic from '@sigil-sifter/magic';

describe('Set extension', () => {
    const alpha = { name: 'Alpha', code: 'LEA' };
    const custom = { name: 'Custom', code: 'CUS', expr: /^homebrew$/i };
    let sets;

    beforeAll(() => {
        const sifter = new Sifter();
        Magic(sifter, undefined, { sets: [alpha, custom] });
        sets = sifter.SetExtension;
    });

    it('resolves sets by name or code, ignoring case', () => {
        expect(sets.resolveSet('alpha')).toBe(alpha);
        expect(sets.resolveSet('lea')).toBe(alpha);
        expect(sets.resolveSet('Beta')).toBeUndefined();
    });

    it('keeps a set expression that was provided', () => {
        expect(sets.resolveSet('HOMEBREW')).toBe(custom);
        expect(sets.resolveSet('custom')).toBeUndefined();
    });

    it('defaults to no sets', () => {
        const sifter = new Sifter();
        Magic(sifter);
        expect(sifter.SetExtension.resolveSet('lea')).toBeUndefined();
    });
});
