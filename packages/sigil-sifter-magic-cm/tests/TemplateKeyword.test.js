import Sifter from 'sigil-sifter';
import Magic from '@sigil-sifter/magic';
import CardMagicianMagic from '@sigil-sifter/magic-cm';

describe('Template keyword', () => {
    const main = { front: { template: 'magic/M15/Main' }, tags: [] };
    const split = {
        front: { template: 'magic/M15/Split' },
        back: { template: 'magic/M15/Main' },
        tags: []
    };
    const emblem = { front: { template: 'magic/M20/Emblem' }, tags: [] };
    let sifter;

    beforeAll(() => {
        sifter = new Sifter();
        Magic(sifter);
        CardMagicianMagic(sifter);
    });

    it('matches any face template', () => {
        expect(sifter.filter([main, split, emblem], 'template:main'))
            .toEqual([main, split]);
        expect(sifter.filter([main, split, emblem], 'template:emblem'))
            .toEqual([emblem]);
    });
});
