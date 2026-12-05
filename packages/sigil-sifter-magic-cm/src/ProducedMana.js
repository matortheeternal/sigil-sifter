const manaSymbols = /\{([WUBRGC])}/g;
const manaAddition = /\badds?\b([^.;\n]*)/gi;
const variableColors = new RegExp([
    'colors?', 'any (?:one )?type', 'any combination of (?:mana )?types',
    'last noted type'
].join('|'), 'i');
const anyManaType = /any (?:one )?type|any combination of (?:mana )?types/i;
const copiedProduction = /could produce|produced/i;
const landType = /\bLand\b/;
const basicLandTypes = [
    [/\bPlains\b/, 'W'],
    [/\bIsland\b/, 'U'],
    [/\bSwamp\b/, 'B'],
    [/\bMountain\b/, 'R'],
    [/\bForest\b/, 'G']
];

function intrinsicMana(face) {
    if (!landType.test(face.superType || '')) return [];
    return basicLandTypes
        .filter(([pattern]) => pattern.test(face.subType || ''))
        .map(([, color]) => color);
}

function clauseMana(clause) {
    const colors = [...clause.matchAll(manaSymbols)].map(match => match[1]);
    if (variableColors.test(clause)) colors.push(...'WUBRG');
    if (anyManaType.test(clause) && !copiedProduction.test(clause)) colors.push('C');
    return colors;
}

export default function producedMana(face) {
    if (face.producedMana) return face.producedMana;
    const colors = intrinsicMana(face);
    for (const match of (face.rulesText || '').matchAll(manaAddition)) {
        colors.push(...clauseMana(match[1]));
    }
    return [...new Set(colors)];
}
