import defaultColors, { colorOption } from '../data/colors.js';
import defaultGuilds from '../data/guilds.js';
import { escapeRegExp } from '../core/regExp.js';

function listCustomColors(customColors) {
    return typeof customColors === 'function' ? customColors() : customColors;
}

export default class ColorExtension {
    constructor(data) {
        this.baseColors = data.colors || defaultColors;
        this.guilds = data.guilds || defaultGuilds;
        this.customColors = data.customColors || [];
    }

    get colors() {
        const custom = listCustomColors(this.customColors)
            .map(({ id, name }) => colorOption(id.toUpperCase(), name));
        return this.baseColors.concat(custom);
    }

    resolveColors(str) {
        const allOptions = this.colors.concat(this.guilds);
        const colorByName = allOptions.find(c => c.expr.test(str));
        return colorByName
            ? colorByName.colorChars
            : [...new Set(str.toUpperCase().split(''))];
    }

    get colorNamesPattern() {
        const colorNames = this.colors.concat(this.guilds)
            .map(c => escapeRegExp(c.name));
        return `(${colorNames.join('|')})`;
    }

    get colorNamesExpr() {
        return new RegExp(`^${this.colorNamesPattern}`, 'i');
    }

    get quotedColorNamesExpr() {
        return new RegExp(`^"${this.colorNamesPattern}"`, 'i');
    }

    get colorCharsExpr() {
        const chars = this.colors.map(c => c.id)
            .filter(id => id.length === 1)
            .map(escapeRegExp);
        return new RegExp(`^([${chars.join('')}]+)`, 'i');
    }

    match(str) {
        return str.match(this.quotedColorNamesExpr)
            || str.match(this.colorNamesExpr)
            || str.match(this.colorCharsExpr);
    }
}
