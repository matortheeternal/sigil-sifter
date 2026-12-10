import Sifter from 'sigil-sifter';
import Magic from '@sigil-sifter/magic';
import cards from '../fixtures/cards.json' with { type: 'json' };
import ScryfallCard from '../../src/ScryfallCard.js';
import { expectCardNames, expectNotCardNames } from '../helpers.js';

describe('Produces keyword', () => {
    let sifter;

    beforeAll(() => {
        sifter = new Sifter();
        Magic(sifter, ScryfallCard);
    });

    it('matches single color exactly with =', () => {
        const res = sifter.filter(cards, 'produces=W');
        expect(res).toEqual([]);
        const res2 = sifter.filter(cards, 'produces=G');
        expectCardNames(res2, [
            'Llanowar Elves', 'The Great Henge',
            'Gaea\'s Cradle', 'Dryad Arbor'
        ]);
    });

    it('does not match when extra colors are present (=)', () => {
        const res = sifter.filter(cards, 'produces=R');
        expectCardNames(res, ['Seething Song']);
    });

    it('matches not equal (!=)', () => {
        const res = sifter.filter(cards, 'produces!=G');
        expect(res.find(c => c.name === 'Llanowar Elves')).toBeUndefined();
        expect(res.find(c => c.name === 'Seething Song')).toBeDefined();
    });

    it('matches multiple colors exactly with =', () => {
        const res = sifter.filter(cards, 'produces=GR');
        expectCardNames(res, ['Domri, Anarch of Bolas', 'Savage Ventmaw']);
    });

    it('greaterThan (>) requires superset', () => {
        const res = sifter.filter(cards, 'produces>G');
        expectCardNames(res, [
            'Domri, Anarch of Bolas', 'Savage Ventmaw', // GR
            'Birds of Paradise', 'Deathrite Shaman', 'Mirari\'s Wake',
            'Black Lotus', 'Jegantha, the Wellspring', 'City of Brass',
            'Timeless Lotus'
        ]);
    });

    it('lessThan (<) requires strict subset', () => {
        const res = sifter.filter(cards, 'produces<GR');
        expectCardNames(res, ['Llanowar Elves', 'Seething Song']);
    });

    it('greaterThanOrEqual works correctly (>=)', () => {
        const res = sifter.filter(cards, 'produces>=GR');
        expectCardNames(res, [
            'Domri, Anarch of Bolas', 'Savage Ventmaw',
            'Birds of Paradise', 'Jegantha, the Wellspring',
            'City of Brass', 'Timeless Lotus', 'Mirari\'s Wake'
        ]);
    });

    it('lessThanOrEqual works correctly (<=)', () => {
        const res = sifter.filter(cards, 'produces<=GR');
        expectCardNames(res, [
            'Llanowar Elves', 'Seething Song',
            'Domri, Anarch of Bolas', 'Savage Ventmaw'
        ]);
    });

    it('includes (:) behaves like >=', () => {
        const res1 = sifter.filter(cards, 'produces:G');
        const res2 = sifter.filter(cards, 'produces>=G');
        expect(res1).toEqual(res2);
        expectCardNames(res1, [
            'Llanowar Elves', 'The Great Henge', 'Gaea\'s Cradle', 'Dryad Arbor',
            'Domri, Anarch of Bolas', 'Savage Ventmaw', 'Birds of Paradise',
            'Deathrite Shaman', 'Mirari\'s Wake', 'Black Lotus',
            'Jegantha, the Wellspring', 'City of Brass', 'Timeless Lotus'
        ]);
    });

    it('matches colorless producers (C)', () => {
        const res = sifter.filter(cards, 'produces=C');
        expectCardNames(res, ['Sol Ring']);
    });

    it('matches mixed colorless + colors', () => {
        const res = sifter.filter(cards, 'produces>=C');
        expectCardNames(res, ['Sol Ring', 'Talisman of Creativity']);
    });

    it('handles five-color producers', () => {
        const res = sifter.filter(cards, 'produces=WUBRG');
        expectCardNames(res, [
            'Birds of Paradise',
            'Deathrite Shaman',
            'Mirari\'s Wake',
            'Black Lotus',
            'Jegantha, the Wellspring',
            'City of Brass',
            'Timeless Lotus'
        ]);
    });

    it('handles can filter with numbers', () => {
        const res = sifter.filter(cards, 'produces>0');
        expectCardNames(res, [
            'Birds of Paradise',
            'Sol Ring'
        ]);
    });

    it('matches an exact number of produced colors', () => {
        const res = sifter.filter(cards, 'produces=1');
        expectCardNames(res, ['Llanowar Elves', 'Sol Ring', 'Dark Ritual']);
        expectNotCardNames(res, ['Domri, Anarch of Bolas', 'Black Lotus']);
    });

    it('treats includes with a number like equality', () => {
        const res = sifter.filter(cards, 'produces:2');
        expect(res.map(card => card.name).sort())
            .toEqual(['Domri, Anarch of Bolas', 'Savage Ventmaw']);
    });

    it('matches fewer produced colors than a number', () => {
        const res = sifter.filter(cards, 'produces<1');
        expectCardNames(res, ['Grizzly Bears', 'Lightning Bolt']);
        expectNotCardNames(res, ['Sol Ring', 'Llanowar Elves']);
    });
});
