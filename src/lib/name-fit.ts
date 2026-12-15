/**
 * Width of a name's longest word in the display face (NHD 900, uppercase), in ems. The profile and founder heroes
 * set it as --nw so CSS can cap the H1 at the size where that word still fits the phone column (no JS, no flash).
 * Advances measured in the browser Dec 15 2026; .97 covers kerning and the -.005em tracking. Unknown letters count wide.
 */
const ADV: Record<string, number> = {
  A: 0.76, B: 0.692, C: 0.726, D: 0.744, E: 0.644, F: 0.617, G: 0.747, H: 0.731, I: 0.302, J: 0.581, K: 0.726, L: 0.577, M: 0.861,
  N: 0.74, O: 0.763, P: 0.673, Q: 0.763, R: 0.698, S: 0.674, T: 0.662, U: 0.721, V: 0.709, W: 0.99, X: 0.751, Y: 0.722, Z: 0.676,
  '-': 0.338, "'": 0.251, '’': 0.251, '.': 0.258,
}
export const nameEm = (name: string) =>
  Math.max(0, ...name.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).map((w) => [...w].reduce((s, c) => s + (ADV[c] ?? 0.8), 0) * 0.97)).toFixed(2)
