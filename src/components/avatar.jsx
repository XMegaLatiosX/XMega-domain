import { useEffect, useState } from "react"

// A round profile picture. Without a picture (or when it does not load) it is the first letter of the nickname in the nickname's colour.
// size is in pixels. The pictures are pixel art, so they are not smoothed.
export default function Avatar({ src, nick, color, size = 16, className = "" }) {
    const [failed, set_failed] = useState(false)
    useEffect(() => { set_failed(false) }, [src])
    const letter = (Array.from((nick || "?").trim())[0] || "?").toUpperCase()
    const box = { width: size, height: size }
    if (src && !failed) {
        return <img src={src} alt="" width={size} height={size} loading="lazy" onError={() => set_failed(true)} style={{ ...box, imageRendering: "pixelated" }} className={`shrink-0 rounded-full object-cover bg-gray-900 ${className}`} />
    }
    return (
        <span aria-hidden="true" style={{ ...box, color, borderColor: color, backgroundColor: `${color}26`, fontSize: Math.round(size * 0.55), lineHeight: 1 }}
            className={`shrink-0 inline-flex items-center justify-center rounded-full border font-bold pixel-font select-none ${className}`}>{letter}</span>
    )
}
