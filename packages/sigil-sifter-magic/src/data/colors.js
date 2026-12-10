import { escapeRegExp } from '../core/regExp.js';

export const colorOption = (id, name) => ({
    id,
    name,
    expr: new RegExp('^' + escapeRegExp(name) + '$', 'i'),
    colorChars: [id]
});

export default [
    colorOption('W', 'White'),
    colorOption('U', 'Blue'),
    colorOption('B', 'Black'),
    colorOption('R', 'Red'),
    colorOption('G', 'Green'),
    colorOption('C', 'Colorless'),
];
