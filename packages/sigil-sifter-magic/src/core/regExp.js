const SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\-]/g;

export function escapeRegExp(text) {
    return text.replace(SPECIAL_CHARACTERS, '\\$&');
}
