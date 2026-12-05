import { MagicCard } from '@sigil-sifter/magic/core';

const colorCharacter = /^[wubrg]$/i;
const manaSymbol = /\{([WUBRGC0-9/HPXYZ]+)\}/gi;
const coloredCharacter = /[WUBRG]/gi;
const reminderText = /\([^()]*\)/g;
const landType = /\bLand\b/i;
const creatureType = /\bcreature\b/i;
const modalSymbol = /^modal_(?:front|back)(?:_|$)/;
const transformText = new RegExp([
    String.raw`\btransform(?:ed)?\b`, String.raw`\bdaybound\b`,
    String.raw`\bdisturb\b`, String.raw`\bmore than meets the eye\b`
].join('|'), 'i');
const borderNames = { '#000000': 'black', '#ffffff': 'white' };
const basicTypes = [
    [/\bPlains\b/i, 'W'], [/\bIsland\b/i, 'U'], [/\bSwamp\b/i, 'B'],
    [/\bMountain\b/i, 'R'], [/\bForest\b/i, 'G']
];

function withoutReminderText(text) {
    let remaining = text;
    while (remaining.includes('(')) {
        const next = remaining.replace(reminderText, '');
        if (next === remaining) return remaining;
        remaining = next;
    }
    return remaining;
}

export default class CardMagicianCardAdapter extends MagicCard {
    get physicalFaces() {
        return [this.card.front, this.card.back].filter(Boolean);
    }

    get faces() {
        const faces = [];
        for (const face of this.physicalFaces) {
            if (face.top && face.bottom) {
                faces.push(face.top, face.bottom);
                continue;
            }
            faces.push(face, face.adventure);
        }
        return faces.filter(Boolean);
    }

    getFaceRulesText(face) {
        return [face.preText, face.rulesText, face.postText].filter(Boolean).join('\n\n');
    }

    getFaceOverrideColors(face) {
        return (face.colorOverride || []).filter(color => colorCharacter.test(color))
            .map(color => color.toUpperCase());
    }

    getFaceColorIdentity(face) {
        const colors = [
            ...(face.manaCost?.colors || []).map(color => color.toUpperCase()),
            ...this.getFaceOverrideColors(face)
        ];
        const text = withoutReminderText(this.getFaceRulesText(face));
        for (const match of text.matchAll(manaSymbol)) {
            colors.push(...(match[1].match(coloredCharacter) || [])
                .map(color => color.toUpperCase()));
        }
        if (!landType.test(face.superType || '')) return colors;
        for (const [pattern, color] of basicTypes) {
            if (pattern.test(face.subType || '')) colors.push(color);
        }
        return colors;
    }

    getFaceBorder(face) {
        const value = (face.borderColor || '#000000').toLowerCase();
        return borderNames[value] || value;
    }

    getFaceWatermark(face) {
        if (face.resolvedWatermark?.imageUrl) return face.resolvedWatermark.id;
        if (face.watermark !== 'autodetect') return face.watermark || '';
        const sources = face.colorIdentity?.getColorsFromSources?.();
        const colors = sources ? Object.keys(sources) : (face.colors || [])
            .filter(color => !color.sources?.override).map(color => color.char);
        const unique = [...new Set(colors)];
        if (unique.length !== 1) return '';
        return `mana/${unique[0]}`;
    }

    faceHasIndicator(face) {
        const count = new Set(this.getFaceOverrideColors(face)).size;
        return count === 1 || count === 2;
    }

    isModalFace(face) {
        return modalSymbol.test(face.faceSymbol || '');
    }

    isTransformFace(face) {
        return transformText.test(face.rulesText || '');
    }

    isMeldFace(face) {
        return ['top', 'bottom'].includes(face.meldStyle) || face.faceSymbol === 'meld';
    }

    getFaceKeywords(face) {
        return (face.keywords || []).map(keyword => keyword.toLowerCase());
    }

    isFrenchVanillaFace(face) {
        if (!creatureType.test(face.superType || '')) return false;
        const keywords = this.getFaceKeywords(face);
        if (!keywords.length) return false;
        const abilityWords = this.sifter.KeywordExtension.abilityWords;
        const normalizedAbilityWords = abilityWords.map(word => word.toLowerCase());
        const hasAbilityWord = keywords.some(word =>
            normalizedAbilityWords.includes(word)
        );
        if (hasAbilityWord) return false;
        const lines = this.getFaceRulesText(face).split('\n')
            .map(line => line.trim().toLowerCase()).filter(Boolean);
        const hasOnlyKeywords = lines.every(line =>
            keywords.some(keyword => line.startsWith(keyword))
        );
        return lines.length > 0 && hasOnlyKeywords;
    }
}
