import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"

// A small warning that stays on screen while the page cannot animate: the system asks for no animations ("reduce motion", which Windows
// also turns on with battery saver), or the browser really is not running them. The logo, the rings and the glow are CSS animations,
// so without them the site looks frozen even though the sound is heard. Clicking it lists the usual reasons.
// It does not depend on any animation to be visible: the little ping ring is only decoration.
const QUERY = "(prefers-reduced-motion: reduce)"

function useReducedMotion() {
    const [reduced, set_reduced] = useState(() => typeof window !== "undefined" && window.matchMedia(QUERY).matches)
    useEffect(() => {
        const query = window.matchMedia(QUERY)
        const update = () => set_reduced(query.matches)
        update()
        query.addEventListener("change", update)
        return () => query.removeEventListener("change", update)
    }, [])
    return reduced
}

// Runs a tiny animation off screen and checks that its clock moves. Only counts when the tab is visible AND in front (a window that is covered
// or not focused stops animating by itself, and that is not the visitor's setting), and only after two misses in a row, so a busy moment is not
// taken for "animations are off". It checks again whenever the window comes back to the front.
const ready = () => !document.hidden && document.hasFocus()
function useAnimationStuck() {
    const [stuck, set_stuck] = useState(false)
    useEffect(() => {
        let misses = 0
        let timer = 0
        let probe = null
        const run = () => {
            if (!ready()) return
            if (!probe) {
                probe = document.createElement("div")
                probe.setAttribute("aria-hidden", "true")
                probe.style.cssText = "position:fixed;left:-9px;top:-9px;width:1px;height:1px;opacity:0;pointer-events:none"
                document.body.appendChild(probe)
            }
            if (typeof probe.animate !== "function") { set_stuck(true); return }
            const animation = probe.animate([{ transform: "translateX(0)" }, { transform: "translateX(1px)" }], { duration: 1000, iterations: Infinity })
            const first = animation.currentTime
            timer = window.setTimeout(() => {
                const moved = Number(animation.currentTime) - Number(first)
                animation.cancel()
                if (!ready()) { misses = 0; return }
                misses = moved >= 150 ? 0 : misses + 1
                if (misses >= 2) set_stuck(true)
                else if (misses === 0) set_stuck(false)
                else timer = window.setTimeout(run, 400)
            }, 700)
        }
        const start = window.setTimeout(run, 1500)
        const on_visible = () => { if (ready()) { misses = 0; window.clearTimeout(timer); run() } }
        document.addEventListener("visibilitychange", on_visible)
        window.addEventListener("focus", on_visible)
        return () => {
            window.clearTimeout(start)
            window.clearTimeout(timer)
            document.removeEventListener("visibilitychange", on_visible)
            window.removeEventListener("focus", on_visible)
            probe?.remove()
        }
    }, [])
    return stuck
}

function Reason({ title, detected, children }) {
    return (
        <li className="border-l-2 border-amber-500/60 pl-2.5">
            <div className="text-amber-200 font-semibold">{title}{detected && <span className="ml-2 text-[0.7rem] font-normal text-gray-950 bg-amber-400 px-1.5 py-0.5 rounded-sm">found on your device</span>}</div>
            <div className="text-cyan-100/80">{children}</div>
        </li>
    )
}

export default function MotionNotice() {
    const reduced = useReducedMotion()
    const stuck = useAnimationStuck()
    const [open, set_open] = useState(false)
    const [site_off, set_site_off] = useState({ rhythm: false, perf: false })
    const button = useRef(null)

    useEffect(() => {
        if (!open) return
        const root = document.documentElement
        set_site_off({ rhythm: root.classList.contains("rhythm-off"), perf: root.classList.contains("perf-low") })
        const on_key = (event) => { if (event.key === "Escape") { set_open(false); button.current?.focus() } }
        window.addEventListener("keydown", on_key)
        return () => window.removeEventListener("keydown", on_key)
    }, [open])

    if (!reduced && !stuck) return null
    return (
        <>
            <button ref={button} type="button" onClick={() => set_open((value) => !value)} aria-expanded={open} aria-controls="motion-notice-panel"
                className="fixed bottom-20 right-4 z-[80] flex items-center gap-2 h-9 px-2.5 rounded-sm border-2 border-amber-400 bg-gray-950 text-amber-300 text-xs cursor-pointer hover:bg-gray-900">
                <span className="relative flex size-5 items-center justify-center" aria-hidden="true">
                    <span className="absolute inset-0 rounded-full bg-amber-400/40 animate-ping" />
                    <span className="relative flex size-5 items-center justify-center rounded-full bg-amber-400 text-gray-950 font-bold leading-none">!</span>
                </span>
                <span className="hidden sm:inline">animations are off</span>
                <span className="sm:hidden sr-only">animations are off</span>
            </button>
            {open && (
                <div id="motion-notice-panel" role="dialog" aria-label="why the animations are not moving"
                    className="fixed bottom-32 right-4 z-[80] w-[min(24rem,calc(100vw-2rem))] max-h-[min(34rem,calc(100vh-10rem))] overflow-auto border-2 border-amber-400 bg-gray-950 p-3 text-sm text-cyan-100 shadow-lg">
                    <div className="flex items-start justify-between gap-3">
                        <h2 className="pixel-font text-lg text-amber-300">why is nothing moving?</h2>
                        <button type="button" onClick={() => { set_open(false); button.current?.focus() }} aria-label="close" className="text-amber-300 cursor-pointer px-1 leading-none text-lg">×</button>
                    </div>
                    <p className="mt-1 text-cyan-100/80">This site moves with the music, but your browser says animations should stay still, so the logo, the rings and the glow can't pulse. The sound and the bars still work, only the animations are blocked. The usual reasons:</p>
                    <ul className="mt-3 flex flex-col gap-3">
                        <Reason title="Animations are turned off in the system" detected={reduced}>
                            Windows: Settings &gt; Accessibility &gt; Visual effects &gt; Animation effects (turn it on). Mac: System Settings &gt; Accessibility &gt; Display &gt; Reduce motion (turn it off). iPhone: Settings &gt; Accessibility &gt; Motion &gt; Reduce Motion (off). Android: Settings &gt; Accessibility &gt; Remove animations (off).
                        </Reason>
                        <Reason title="Battery saver / low power mode">
                            Windows battery saver switches animations off by itself, and iPhone Low Power Mode and Android battery saver slow them down. Plug in the charger or turn the mode off. In Chrome there is also Energy saver (chrome://settings/performance).
                        </Reason>
                        {(site_off.rhythm || site_off.perf) && (
                            <Reason title="Turned down in this site's settings" detected>
                                {site_off.rhythm ? "Rhythm is switched off" : "Performance is set to low"}, which hides the pulses on purpose. You can change it in <Link to="/settings" onClick={() => set_open(false)} className="underline text-cyan-300">settings</Link>.
                            </Reason>
                        )}
                        {stuck && !reduced && (
                            <Reason title="The browser is not running animations" detected>
                                A quick test animation did not move. A very slow computer, an extension or a power saving mode can cause this.
                            </Reason>
                        )}
                    </ul>
                    <p className="mt-3 text-xs text-cyan-100/60">After changing it, reload the page. This button disappears by itself once animations work.</p>
                </div>
            )}
        </>
    )
}
