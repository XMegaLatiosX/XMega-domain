-- Rewrites only TWO text blocks of the art-site post (the "meet her" one and the "honest part" one), because the art is mostly hers now and she has a name: Komi Shōmi.
-- It does NOT touch images, videos, thumbnail or any other block, so what you already edited in the blog editor stays.
-- A block is found by a phrase inside it ("meet her." and "now the honest part"). If you already rewrote that block by hand, it stays as you left it.
-- Paste into Supabase > SQL Editor > Run.

update public.blog_posts p
set content = (
    select jsonb_agg(
        case
            when e.elem->>'type' = 'embed' and e.elem->>'value' like '%meet her.%' then
                jsonb_set(e.elem, '{value}', to_jsonb($a$<div style="text-align:left;font-weight:400;line-height:1.7"><p>meet <b>Komi Shōmi</b>. she's the girl on the front page, and she already has a personality.</p><p style="margin-top:.8rem">her eyes follow your mouse, and she actually reacts to it. mouse far away: she's chill. get closer and she's happy. hover her face and she freaks out, there's even a sweat drop. click her face and she gets angry, <b>&gt; &lt;</b> eyes and an anger mark.</p><p style="margin-top:.8rem">leave her alone for 5 seconds and she gets sleepy. 10 seconds and she's out cold, Zzz floating up. move the mouse and she wakes up.</p></div>$a$::text))
            when e.elem->>'type' = 'embed' and e.elem->>'value' like '%now the honest part%' then
                jsonb_set(e.elem, '{value}', to_jsonb($b$<div style="text-align:left;font-weight:400;line-height:1.7"><p>now the honest part: Komi is already mostly my art. the scene is split in layers (hair, face, eyes, mouth, fringe...) and each one is a PNG, so I draw in Aseprite, save over the old file and she updates by herself.</p><p style="margin-top:.8rem">a few layers are still the placeholder pixels I started with. I'm swapping them one by one.</p><p style="margin-top:.8rem">and this is the reason all of it exists: a place for my art. I'm thinking about opening commissions, and I have a few ideas for tools around it, like a board that shows how many slots are open and a price calculator. nothing built yet, just ideas I want to try.</p><p style="margin-top:.8rem">oh, and yes, her name is a pun. say it out loud, fast: Komi Shōmi. <i>commission me.</i> 😅</p></div>$b$::text))
            else e.elem
        end
        order by e.ord
    )
    from jsonb_array_elements(p.content) with ordinality as e(elem, ord)
)
where p.url_slug = 'art-site';
