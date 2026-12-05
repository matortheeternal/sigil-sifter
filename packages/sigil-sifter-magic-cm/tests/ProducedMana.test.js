import producedMana from '../src/ProducedMana.js';
import CardMagicianCard from '../src/CardMagicianCard.js';

function expectMana(rulesText, expected, fields = {}) {
    expect(producedMana({ rulesText, ...fields }).sort()).toEqual([...expected].sort());
}

describe('Card Magician produced mana inference', () => {
    it('reads only symbols after add, excluding costs and later sentences', () => {
        const text = '{G}, {T}: Add {U} or {B}. '
            + 'Spend this mana only to activate {R} abilities.';
        expectMana(text, 'UB');
        expectMana('{W}: Target creature gets +1/+1.', '');
        expectMana('Add a lore counter.', '');
    });

    it('recognizes triggered production and variable colors', () => {
        const trigger = 'Whenever enchanted land is tapped for mana, '
            + 'its controller adds {G}{G}.';
        expectMana(trigger, 'G');
        expectMana('{T}: Add one mana of the chosen color.', 'WUBRG');
        expectMana('{T}: Add two mana of different colors.', 'WUBRG');
        expectMana('{T}: Add one mana of any type.', 'WUBRGC');
        const copiedMana = '{T}: Add one mana of any type '
            + 'that a land you control could produce.';
        expectMana(copiedMana, 'WUBRG');
    });

    it('recognizes intrinsic abilities only for lands', () => {
        expectMana('', 'WU', { superType: 'Land', subType: 'Plains Island' });
        expectMana('Enchant Forest', '', { superType: 'Enchantment' });
        expectMana('', '', { superType: 'Creature', subType: 'Forest' });
    });

    it('preserves explicit metadata and handles missing text', () => {
        expectMana('Add {G}.', '', { producedMana: [] });
        expectMana('Add {G}.', 'R', { producedMana: ['R'] });
        expect(producedMana({})).toEqual([]);
    });

    it('combines production from both faces', () => {
        const data = {
            front: { rulesText: 'Add {G}.' },
            back: { rulesText: 'Add {U}.' }
        };
        const adapter = new CardMagicianCard(null, data);
        expect(adapter.produces.sort()).toEqual(['G', 'U']);
    });
});
