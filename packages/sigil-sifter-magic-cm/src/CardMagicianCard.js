import CardMagicianCardAdapter from './CardMagicianCardAdapter.js';
import producedMana from './ProducedMana.js';

const collectorDigits = /\d+/;
const phyrexianSymbol = /\{[\/WUBRGC]+[HP]}/i;

export default class CardMagicianCard extends CardMagicianCardAdapter {
    get artists() {
        return this.physicalFaces.reduce((artists, face) => {
            if (face.illustrator) artists.push(face.illustrator);
            return artists;
        }, []);
    }

    get template() {
        return this.physicalFaces.map(face => face.template).filter(Boolean);
    }

    get border() {
        return this.getFaceBorder(this.card.front);
    }

    get collectorNumber() {
        const value = this.card.front.collectorNumber
            || this.card.front.autoCollectorNumber
            || '0';
        return parseInt(value.match(collectorDigits)?.[0] || '0');
    }

    get colors() {
        const colors = this.faces.flatMap(f => {
            return f.colors?.map?.(c => c.char.toUpperCase()) || [];
        });
        return [...new Set(colors)];
    }

    get colorIdentity() {
        const colorIdentities = this.faces.flatMap(
            face => this.getFaceColorIdentity(face)
        );
        return [...new Set(colorIdentities)];
    }

    get flavorTexts() {
        return this.faces.map(face => (face.flavorText || ''));
    }

    get frame() {
        return this.card.front.frame || '';
    }

    get frameEffects() {
        return [];
    }

    get keywords() {
        const keywords = this.card.keywords?.map(keyword => keyword.toLowerCase())
            ?? this.faces.flatMap(face => this.getFaceKeywords(face));
        return [...new Set(keywords)];
    }

    get language() {
        return this.card.front.language || '';
    }

    get loyalty() {
        return parseInt(this.faces.find(face => face.loyalty)?.loyalty);
    }

    get names() {
        return this.faces.map(face => (face.name || ''));
    }

    get manaValues() {
        return this.faces.map(face => (face.manaCost?.cmc || 0));
    }

    get manaCosts() {
        return this.faces.map(face => face.manaCost?.toString() || '');
    }

    get produces() {
        const produces = this.faces.flatMap(
            face => producedMana({ ...face, rulesText: this.getFaceRulesText(face) })
        );
        return [...new Set(produces)];
    }

    get pts() {
        return this.faces
            .filter(face =>
                face.power !== undefined && face.power !== '' && face.power !== null
            )
            .map(face => ({
                power: parseInt(face.power) || 0,
                toughness: parseInt(face.toughness) || 0
            }));
    }

    get rarity() {
        return this.card.front.rarity || '';
    }

    get rulesTexts() {
        return this.faces.map(face => this.getFaceRulesText(face));
    }

    get stamp() {
        return this.isUniversesBeyond ? 'ub' : '';
    }

    get tags() {
        return this.card.tags || [];
    }

    get typeLines() {
        return this.faces.map(face => [
            face.superType,
            face.subType
        ].filter(Boolean).join(' — '));
    }

    get watermarks() {
        const watermarks = this.physicalFaces.map(face => this.getFaceWatermark(face));
        return watermarks.filter(Boolean);
    }

    get hasIndicator() {
        return this.faces.some(face => this.faceHasIndicator(face));
    }

    get isDFC() {
        return this.physicalFaces.length > 1;
    }

    get isEtched() {
        return false;
    }

    get isFlip() {
        return false;
    }

    get isFoil() {
        return false;
    }

    get isFrenchVanilla() {
        return this.faces.some(face => this.isFrenchVanillaFace(face));
    }

    get isFullArt() {
        return this.physicalFaces.some(
            face => face.artSize === 'borderless'
        );
    }

    get isGlossy() {
        return false;
    }

    get isHybrid() {
        return this.manaCosts.some(cost => cost.includes('/'));
    }

    get isMDFC() {
        return this.isDFC
            && this.physicalFaces.some(face => this.isModalFace(face));
    }

    get isMeld() {
        return this.physicalFaces.some(face => this.isMeldFace(face));
    }

    get isModal() {
        return this.rulesTexts.some(rt => {
            return rt.includes('\n•')
                || rt.includes('{P}');
        }) || this.keywords.includes('spree');
    }

    get isNonFoil() {
        return true;
    }

    get isPhyrexian() {
        return this.manaCosts.some(cost => {
            return cost.includes('H');
        }) || this.rulesTexts.some(rt => {
            return phyrexianSymbol.test(rt);
        });
    }

    get isSplit() {
        return this.physicalFaces
            .some(face => Boolean(face.top && face.bottom));
    }

    get isTextless() {
        return false;
    }

    get isTransform() {
        return this.isDFC
            && !this.isMDFC
            && this.physicalFaces.some(face => this.isTransformFace(face));
    }

    get isUniversesBeyond() {
        return this.physicalFaces.some(face => face.ubStyle === 'standard');
    }
}
