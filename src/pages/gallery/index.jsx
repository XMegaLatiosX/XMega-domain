import { Link } from "react-router-dom"
import Screen from "../../components/screen"
import Header from "../../components/header"
import NavUpperBar from "../../components/navupperbar"
import Sidebar from "../../components/sidebar"
import pixelart_thumbnail from "../../assets/images/pixelart_thumbnail.png"
import edits_thumbnail from "../../assets/images/edits-thumbnail.png"
import dance_thumbnail from "../../assets/images/dance-thumbnail.png"
import photos_thumbnail from "../../assets/images/photos_thumbnail.png"

// The folders are slanted strips side by side (stacked bands on a phone), each in its own colour, all "awake" at once like several
// domains opened together. The one under the mouse (or focused with the keyboard) grows and wakes up, the others dim.
// The strips are cut with clip-path (the slant is a fixed length, so it stays the same while a strip grows) and the glow around them is a
// drop-shadow on the link. Nothing here needs the beat: the aura breathes on its own. With "reduce motion" everything just stays still.
// (written out in full, not built from pieces: Tailwind only finds class names that are spelled out in the file. The slant is 1.5rem.)
const CUT_WIDE = "md:[clip-path:polygon(1.5rem_0,100%_0,calc(100%_-_1.5rem)_100%,0_100%)]"
const CUT_TALL = "[clip-path:polygon(0_0,100%_1.5rem,100%_100%,0_calc(100%_-_1.5rem))]"

const STYLES = `
@keyframes domain_breathe { 0%, 100% { opacity: .28; transform: scale(1); } 50% { opacity: .55; transform: scale(1.1); } }
@keyframes domain_ring { 0% { opacity: .85; transform: translate(-50%, -50%) scale(.15); } 100% { opacity: 0; transform: translate(-50%, -50%) scale(2.6); } }
@media (prefers-reduced-motion: reduce) { .domain-motion { animation: none !important; } }
`

function Domain({ to, src, name, note, color, delay, first }) {
    return (
        <Link to={to} aria-label={`${name}: ${note}`}
            style={{ filter: `drop-shadow(0 0 10px ${color}88)` }}
            className={`group/strip relative block min-h-0 min-w-0 flex-1 outline-none motion-safe:transition-[flex-grow] motion-safe:duration-500 hover:grow-[2.6] focus-visible:grow-[2.6] ${first ? "" : "-mt-3 md:mt-0 md:-ml-5"}`}>
            <div className={`absolute inset-0 overflow-hidden bg-gray-950 ${CUT_TALL} ${CUT_WIDE} motion-safe:transition-[filter] motion-safe:duration-500 [filter:brightness(.8)] group-hover/strip:[filter:brightness(1.05)] group-focus-visible/strip:[filter:brightness(1.05)] md:group-hover/row:[&:not(:hover)]:[filter:brightness(.45)_saturate(.6)]`}>
                <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 motion-safe:transition-transform motion-safe:duration-700 group-hover/strip:scale-100 group-focus-visible/strip:scale-100" />
                {/* the aura of the domain: a coloured glow that breathes, and rings that spread out while the strip is awake */}
                <div aria-hidden="true" className="domain-motion absolute inset-0 mix-blend-screen" style={{ background: `radial-gradient(circle at 50% 42%, ${color} 0%, transparent 62%)`, animation: `domain_breathe 3.4s ease-in-out ${delay} infinite` }} />
                <span aria-hidden="true" className="domain-motion absolute left-1/2 top-[42%] hidden aspect-square w-3/4 rounded-full border-2 group-hover/strip:block group-focus-visible/strip:block" style={{ borderColor: color, animation: "domain_ring 1.3s ease-out infinite" }} />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-8 md:px-10 pb-5 md:pb-8">
                    <h2 className="pixel-font text-2xl md:text-3xl [text-shadow:0_2px_0_#000]" style={{ color }}>{name}</h2>
                    <p className="text-xs md:text-sm text-cyan-100/80 md:max-h-0 md:opacity-0 overflow-hidden motion-safe:transition-all motion-safe:duration-500 group-hover/strip:max-h-10 group-hover/strip:opacity-100 group-focus-visible/strip:max-h-10 group-focus-visible/strip:opacity-100">{note}</p>
                </div>
            </div>
        </Link>
    )
}

function GalleryHome() {
    return (
        <Screen>
            <Header />
            <NavUpperBar />
            <Sidebar />
            <style>{STYLES}</style>
            <main className="relative w-screen h-[calc(100vh-6.5rem)] overflow-hidden flex flex-col">
                <div className="px-4 pt-4 pb-3 shrink-0">
                    <h1 className="pixel-font text-3xl text-cyan-300">gallery</h1>
                    <p className="text-sm text-cyan-700">pick a folder</p>
                </div>
                <div className="group/row flex-1 min-h-0 flex flex-col md:flex-row px-3 md:px-6 pb-20 md:pb-6">
                    <Domain first to="/gallery/pixelarts" src={pixelart_thumbnail} name="pixel arts" note="sprites and scenes" color="#22d3ee" delay="0s" />
                    <Domain to="/gallery/edits" src={edits_thumbnail} name="edits" note="videos and visuals" color="#e879f9" delay="-0.9s" />
                    <Domain to="/gallery/dances" src={dance_thumbnail} name="dance" note="moves and sessions" color="#fbbf24" delay="-1.8s" />
                    <Domain to="/gallery/photos" src={photos_thumbnail} name="photos" note="moments" color="#a3e635" delay="-2.6s" />
                </div>
            </main>
        </Screen>
    )
}
export default GalleryHome
