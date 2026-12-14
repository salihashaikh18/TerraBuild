const GLYPHS: Record<string, string[]> = {
 '2': ['01110','10001','00001','00010','00100','01000','11111'],
 '3': ['11110','00001','00001','01110','00001','00001','11110'],
 '4': ['00010','00110','01010','10010','11111','00010','00010'],
 '5': ['11111','10000','10000','11110','00001','00001','11110'],
 '6': ['00110','01000','10000','11110','10001','10001','01110'],
 '7': ['11111','00001','00010','00100','01000','01000','01000'],
 '8': ['01110','10001','10001','01110','10001','10001','01110'],
 '9': ['01110','10001','10001','01111','00001','00010','01100'],
};
// Render path geometry, not answer text or accessible plaintext in the challenge payload.
export function glyphPath(character: string, x: number, rotation: number) {
 const path = GLYPHS[character].flatMap((row, y) => row.split('').map((pixel, column) => pixel === '1' ? `M${column * 4} ${y * 5}h4v5h-4z` : '')).join('');
 return `<path d="${path}" transform="translate(${x} 16) rotate(${rotation} 10 18)" fill="#0B1F3A"/>`;
}
