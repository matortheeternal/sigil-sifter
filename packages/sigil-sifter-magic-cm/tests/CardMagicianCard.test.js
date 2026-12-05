import Sifter from 'sigil-sifter';
import Magic from '@sigil-sifter/magic';
import CardMagicianMagic from '@sigil-sifter/magic-cm';
import CardMagicianCard from '../src/CardMagicianCard.js';
import { records, decodeCard, realCard } from './realCards.js';
import { ManaCost } from 'mana-scribe';

function card(front = {}, back) {
    const data = { front, tags: [] };
    if (back) data.back = back;
    return data;
}

describe('Card Magician schema compatibility', () => {
    let sifter;
    const pale = name => realCard('mtg-the-pale-age', name);
    const underground = name => realCard('mtg-underground', name);
    const wrap = data => new CardMagicianCard(sifter, data);
    const matches = (data, query) => sifter.filter([data], query).length === 1;

    beforeAll(() => {
        sifter = new Sifter();
        Magic(sifter);
        CardMagicianMagic(sifter);
    });

    it('decodes actual saved mana costs into the runtime class', () => {
        const omnus = pale('Omnus');
        expect(omnus.front.manaCost instanceof ManaCost).toBeTrue();
        expect(wrap(omnus).manaValues).toEqual([6]);
        expect(matches(omnus, 'mv=6')).toBeTrue();
        expect(wrap(omnus).manaCosts).toEqual(['1WUBRG']);
    });

    it('handles standard fields on saved cards', () => {
        const omnus = wrap(pale('Omnus'));
        expect(omnus.loyalty).toBe(6);
        expect(omnus.names).toEqual(['Omnus']);
        expect(omnus.typeLines).toEqual(['Legendary Planeswalker — Omnus']);
        expect(omnus.rarity).toBe('mythic');
        expect(omnus.artists.length).toBe(1);
        expect(omnus.tags).toEqual([]);
        expect(omnus.flavorTexts).toEqual(['']);
        expect(omnus.template).toEqual(['magic/M15/Walker']);
    });

    it('does not interpret missing finish metadata as foil', () => {
        const forest = underground('Forest');
        expect(forest.front.finish).toBeUndefined();
        expect(matches(forest, 'is:foil')).toBeFalse();
        expect(matches(forest, 'is:nonfoil')).toBeTrue();
        expect(matches(forest, 'is:etched')).toBeFalse();
        expect(matches(forest, 'is:glossy')).toBeFalse();
    });

    it('reads face frames and the default black border without throwing', () => {
        const angel = pale('Abduction Angel');
        expect(wrap(angel).frame).toBe('devoid');
        expect(matches(angel, 'frame:devoid')).toBeTrue();
        expect(matches(angel, 'border:black')).toBeTrue();
        expect(matches(underground('Forest'), 'frame:auto')).toBeTrue();
    });

    it('parses card-code and numeric collector numbers', () => {
        expect(matches(underground('Forest'), 'cn=1')).toBeTrue();
        expect(wrap(card({ collectorNumber: '123a' })).collectorNumber).toBe(123);
        expect(wrap(card({ collectorNumber: '005 / 100' })).collectorNumber).toBe(5);
    });

    it('does not manufacture 0/0 stats for blank power fields', () => {
        expect(wrap(underground('Forest')).pts).toEqual([]);
        const zeroPower = wrap(card({ power: '0', toughness: '3' }));
        expect(zeroPower.pts).toEqual([{ power: 0, toughness: 3 }]);
    });

    it('distinguishes color identity from frame colors', () => {
        const akpo = pale('Anglerfish King');
        expect(wrap(akpo).colors).toEqual(['U']);
        expect(wrap(akpo).colorIdentity.sort()).toEqual(['B', 'G', 'R', 'U', 'W']);
        expect(matches(akpo, 'id:r')).toBeTrue();
        expect(wrap(underground('Forest')).colorIdentity).toEqual(['G']);
    });

    it('includes hybrid costs and excludes reminder text from identity', () => {
        const data = card({
            manaCost: ManaCost.parse('2W/U'),
            rulesText: 'Extort ({W/B}: reminder.)\n{R}: Draw a card.',
            colorOverride: ['g', 'a']
        });
        expect(wrap(data).colorIdentity.sort()).toEqual(['G', 'R', 'U', 'W']);
        expect(wrap(data).isHybrid).toBeTrue();
        expect(wrap(card({ manaCost: ManaCost.parse('W/H') })).isPhyrexian).toBeTrue();
        expect(wrap(card({ rulesText: 'Pay {W/H}.' })).isPhyrexian).toBeTrue();
    });

    it('recognizes rendered color indicators from overrides', () => {
        expect(matches(pale('Cat'), 'has:indicator')).toBeTrue();
        expect(matches(underground('Forest'), 'has:indicator')).toBeFalse();
        expect(wrap(card({ colorOverride: ['a', 'c'] })).hasIndicator).toBeFalse();
        expect(wrap(card({ colorOverride: ['w', 'u', 'b'] })).hasIndicator).toBeFalse();
    });

    it('resolves auto and explicit watermarks', () => {
        expect(wrap(underground('Forest')).watermarks).toEqual(['mana/g']);
        expect(wrap(underground('Azorius Estuary')).watermarks).toEqual(['ravnica/wu']);
        const noWatermark = wrap(card({ watermark: 'autodetect', colors: [] }));
        expect(noWatermark.hasWatermark).toBeFalse();
    });

    it('uses supplied keyword metadata without inferring abilities from text', () => {
        const bird = pale('Bird');
        expect(bird.front.keywords).toBeUndefined();
        expect(wrap(bird).keywords).toEqual([]);
        expect(matches(bird, 'kw:flying')).toBeFalse();
        expect(matches(bird, 'is:frenchvanilla')).toBeFalse();
        bird.front.keywords = ['Flying'];
        expect(matches(bird, 'kw:flying')).toBeTrue();
        expect(matches(bird, 'is:frenchvanilla')).toBeTrue();
        expect(wrap(card({ rulesText: 'Flying', keywords: [] })).keywords).toEqual([]);
    });

    it('combines supplied keywords and excludes ability words', () => {
        const front = { keywords: ['Flying'] };
        const back = { keywords: ['Vigilance', 'Flying'] };
        const data = card(front, back);
        expect(wrap(data).keywords).toEqual(['flying', 'vigilance']);
        const frenchVanilla = card({
            superType: 'Creature',
            rulesText: 'Flying\n\nVigilance',
            keywords: ['Flying', 'Vigilance']
        });
        expect(wrap(frenchVanilla).isFrenchVanilla).toBeTrue();
        const abilityWord = card({
            superType: 'Creature',
            rulesText: 'Landfall — Draw a card.',
            keywords: ['Landfall']
        });
        expect(wrap(abilityWord).isFrenchVanilla).toBeFalse();
        const triggeredAbility = card({
            superType: 'Creature',
            rulesText: 'Flying\nWhenever this attacks, draw a card.',
            keywords: ['Flying']
        });
        expect(wrap(triggeredAbility).isFrenchVanilla).toBeFalse();
    });

    it('does not classify every two-sided object as transforming', () => {
        const pioneer = underground('Crystal Pioneer + test');
        expect(wrap(pioneer).isDFC).toBeTrue();
        expect(wrap(pioneer).isTransform).toBeFalse();
        const reference = underground('UDG New Keywords + UDG New Keywords (cont.)');
        expect(wrap(reference).isTransform).toBeFalse();
    });

    it('finds explicit modal symbols on either physical face', () => {
        const front = { faceSymbol: 'autodetect' };
        const back = { faceSymbol: 'modal_back_blue' };
        const data = card(front, back);
        expect(wrap(data).isMDFC).toBeTrue();
        expect(wrap(data).isTransform).toBeFalse();
        expect(wrap(card({ faceSymbol: 'modal_front_white' })).isMDFC).toBeFalse();
    });

    it('uses transform text only when there is a reverse face', () => {
        const front = { rulesText: 'Daybound' };
        expect(wrap(card(front, { rulesText: 'Nightbound' })).isTransform).toBeTrue();
        expect(wrap(card(front)).isTransform).toBeFalse();
        const incubator = card({ rulesText: 'Create an Incubator token. Transform it.' });
        expect(wrap(incubator).isTransform).toBeFalse();
    });

    it('uses source-defined meld, UB, and art settings', () => {
        const front = { meldStyle: 'none' };
        const back = { meldStyle: 'bottom', ubStyle: 'standard', artSize: 'borderless' };
        const data = card(front, back);
        expect(wrap(data).isMeld).toBeTrue();
        expect(wrap(data).isUniversesBeyond).toBeTrue();
        expect(wrap(data).stamp).toBe('ub');
        expect(wrap(data).isFullArt).toBeTrue();
        expect(wrap(card()).isFullArt).toBeFalse();
        expect(wrap(card()).isFlip).toBeFalse();
        expect(wrap(card()).isTextless).toBeFalse();
        expect(wrap(card()).frameEffects).toEqual([]);
    });

    it('searches split subcards without confusing them with reverse faces', () => {
        const data = card({
            template: 'magic/M15/Split',
            illustrator: 'Artist',
            top: {
                name: 'Dawn', manaCost: ManaCost.parse('W'),
                rulesText: 'Add {W}.', superType: 'Instant'
            },
            bottom: {
                name: 'Dusk', manaCost: ManaCost.parse('2B'),
                rulesText: 'Destroy target creature.', superType: 'Sorcery'
            }
        });
        const adapter = wrap(data);
        expect(adapter.names).toEqual(['Dawn', 'Dusk']);
        expect(adapter.isSplit).toBeTrue();
        expect(adapter.isDFC).toBeFalse();
        expect(adapter.manaValues).toEqual([1, 3]);
        expect(adapter.artists).toEqual(['Artist']);
        expect(matches(data, 'Dusk')).toBeTrue();
        expect(matches(data, 'produces:W')).toBeTrue();
    });

    it('includes adventure names, costs, types, and rules', () => {
        const data = card({
            name: 'Traveler', superType: 'Creature', manaCost: ManaCost.parse('2G'),
            adventure: {
                name: 'Journey', superType: 'Sorcery', manaCost: ManaCost.parse('U'),
                rulesText: 'Draw a card.'
            }
        });
        expect(wrap(data).names).toEqual(['Traveler', 'Journey']);
        expect(wrap(data).isDFC).toBeFalse();
        expect(matches(data, 'Journey')).toBeTrue();
        expect(matches(data, 't:sorcery')).toBeTrue();
        expect(wrap(data).manaValues).toEqual([3, 1]);
    });

    it('includes Saga pretext and posttext in rules searches and identity', () => {
        const data = card({
            preText: 'Flying', rulesText: 'I — Draw a card.',
            postText: '{R}: Transform this Saga. Add {U}.'
        });
        expect(matches(data, 'o:Transform')).toBeTrue();
        expect(wrap(data).colorIdentity.sort()).toEqual(['R', 'U']);
        expect(wrap(data).produces).toEqual(['U']);
    });

    for (const record of records) {
        it(`evaluates all supported query families on ${record.source}`, () => {
            const data = decodeCard(record.data);
            const queries = [
                'artist:unknown', 'border:black', 'frame:auto', 'stamp:ub', 'lang:en',
                'cn>0', 'c:G', 'id:R', 'mv>0', 'pow=0', 'tou=0', 'loy>0', 'produces:G',
                'kw:flying', 'is:frenchvanilla', 'has:watermark', 'has:indicator',
                'is:split', 'is:mdfc', 'is:transform', 'o:draw', 't:creature'
            ];
            for (const query of queries) {
                const evaluateQuery = () => sifter.filter([data], query);
                expect(evaluateQuery).withContext(query).not.toThrow();
            }
        });
    }
});
