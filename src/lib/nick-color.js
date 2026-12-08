// A colour for every nickname that did not pick one. They all sit in the cyan-to-blue family (hue 165-245), so a colour somebody chose
// on purpose (any hue) stands out, and a new account or visitor is easy to tell. To keep them from repeating, the hue, the saturation and
// the lightness each vary a little: about 80 x 24 x 17 different shades. Readable on the dark site.
// color_for(seed) always gives the same colour for the same seed (a user id or a nickname); random_color() is for visitors without an account.
function hsl_to_hex(h, s, l) {
    s /= 100
    l /= 100
    const k = (n) => (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
    return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")
}

const HUE_FROM = 165
const HUE_SPAN = 81

// a, b, c: three numbers (any size); each one picks one of the three values
function shade(a, b, c) {
    return hsl_to_hex(HUE_FROM + (a % HUE_SPAN), 62 + (b % 24), 60 + (c % 17))
}

export function color_for(seed) {
    let hash = 5381
    for (const ch of String(seed)) hash = (Math.imul(hash, 33) + ch.charCodeAt(0)) >>> 0
    // a second round of mixing so the three picks do not move together
    const mixed = Math.imul(hash ^ (hash >>> 15), 2246822519) >>> 0
    const more = Math.imul(mixed ^ (mixed >>> 13), 3266489917) >>> 0
    return shade(hash, mixed >>> 8, more >>> 4)
}

export function random_color() {
    return shade(Math.floor(Math.random() * HUE_SPAN), Math.floor(Math.random() * 24), Math.floor(Math.random() * 17))
}

export const is_color = (value) => typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)
