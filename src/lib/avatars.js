import { useEffect, useState } from "react"
import { supabase } from "./supabase"

// Profile pictures for the chat and the mural. A message only knows who wrote it (user_id); a logged-in writer has a row in
// profiles with profile_picture, a visitor without an account has none (the message then shows their initial, see components/avatar.jsx).
// One request per batch of new people, and every answer is remembered while the page is open.
const known = new Map() // user_id -> link, or "" when that person has no picture
let broken = false // the profiles table could not be read (no read policy for everyone): stop asking, everybody gets the initial

async function load(ids) {
    const missing = [...new Set(ids)].filter((id) => id && !known.has(id))
    if (!missing.length || broken) return false
    const { data, error } = await supabase.from("profiles").select("id, profile_picture").in("id", missing)
    if (error) { broken = true; return false }
    for (const id of missing) known.set(id, "")
    for (const row of data || []) known.set(row.id, row.profile_picture || "")
    return true
}

// rows: messages or entries with a user_id. Returns a function: picture_of(user_id) gives the link or "".
export function useAvatars(rows) {
    const [, set_version] = useState(0)
    const key = rows.map((row) => row.user_id).filter(Boolean).join(",")
    useEffect(() => {
        let alive = true
        load(key ? key.split(",") : []).then((changed) => { if (alive && changed) set_version((value) => value + 1) }).catch(() => {})
        return () => { alive = false }
    }, [key])
    return (user_id) => (user_id && known.get(user_id)) || ""
}
