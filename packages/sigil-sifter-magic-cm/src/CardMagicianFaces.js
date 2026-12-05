const modalSymbol = /^modal_(?:front|back)(?:_|\/|$)/;
const transformText = new RegExp([
    String.raw`\btransform(?:ed)?\b`, String.raw`\bdaybound\b`,
    String.raw`\bdisturb\b`, String.raw`\bmore than meets the eye\b`
].join('|'), 'i');
const borderNames = { '#000000': 'black', '#ffffff': 'white' };

export default class CardMagicianFaces {
    constructor(card) {
        this.card = card;
    }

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

    rulesText(face) {
        return [face.preText, face.rulesText, face.postText].filter(Boolean).join('\n\n');
    }

    commanderColors(face) {
        return (face.commanderColors || []).map(color => color.toUpperCase());
    }

    border(face) {
        const value = (face.borderColor || '#000000').toLowerCase();
        return borderNames[value] || value;
    }

    isModal(face) {
        return modalSymbol.test(face.faceSymbol || '');
    }

    isTransform(face) {
        return transformText.test(face.rulesText || '');
    }

    isMeld(face) {
        return ['top', 'bottom'].includes(face.meldStyle) || face.faceSymbol === 'meld';
    }
}
