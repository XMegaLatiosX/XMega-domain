-- Blog post about the art / commissions site (the "artistic coding" experiments). Paste into Supabase > SQL Editor > Run.
-- Safe to run again: it replaces the post with url_slug 'art-site'.
-- BEFORE it goes public, in the blog editor: replace the 3 grey placeholder images (night, day, palettes), swap the "video goes here" box
-- for a real video block, put your Instagram profile in the "instagram" link, and pick a thumbnail.
-- To remove it:  delete from public.blog_posts where url_slug = 'art-site';

delete from public.blog_posts where url_slug = 'art-site';

insert into public.blog_posts (id, slug, url_slug, title, icon, thumbnail, summary, content) values
(
    gen_random_uuid(),
    'art site',
    'art-site',
    'a site where my art can live',
    '/media/images/star_icon.png',
    null,
    'I'm building a site to show my art and maybe take commissions. The first thing you see is a pixel girl who follows your mouse, falls asleep, gets angry and dances to the BPM.',
    $content$[
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><p>ok so I'm building a site to show my art, and maybe take commissions, and I got stuck on one thing really fast:</p><p style=\"margin-top:.8rem\">every artist site I open is the same grid of thumbnails. Pretty, sure. But I'm gone in 10 seconds.</p><p style=\"margin-top:.8rem\">so I started from the other side. what if the first thing you see is something <b>alive</b>?</p></div>"
    },
    {
        "type": "image",
        "value": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAxMjAwIDY3NSc+PHJlY3Qgd2lkdGg9JzEyMDAnIGhlaWdodD0nNjc1JyBmaWxsPScjMDYyMDJiJy8+PHJlY3QgeD0nMTInIHk9JzEyJyB3aWR0aD0nMTE3NicgaGVpZ2h0PSc2NTEnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzIyZDNlZScgc3Ryb2tlLXdpZHRoPSc0JyBzdHJva2UtZGFzaGFycmF5PScxOCAxMicvPjx0ZXh0IHg9JzYwMCcgeT0nMzMwJyBmaWxsPScjNjdlOGY5JyBmb250LWZhbWlseT0nbW9ub3NwYWNlJyBmb250LXNpemU9JzQ0JyB0ZXh0LWFuY2hvcj0nbWlkZGxlJz5pbWFnZSAxIMK3IG5pZ2h0PC90ZXh0Pjx0ZXh0IHg9JzYwMCcgeT0nMzg4JyBmaWxsPScjMDg5MWIyJyBmb250LWZhbWlseT0nbW9ub3NwYWNlJyBmb250LXNpemU9JzI4JyB0ZXh0LWFuY2hvcj0nbWlkZGxlJz5yZXBsYWNlIG1lIGluIHRoZSBwb3N0IGVkaXRvcjwvdGV4dD48L3N2Zz4="
    },
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><p>meet her. she's made of code for now (more on that later) but she already has a personality.</p><p style=\"margin-top:.8rem\">her eyes follow your mouse, and she actually reacts to it. mouse far away: she's chill. get closer and she's happy. hover her face and she freaks out, there's even a sweat drop. click her face and she gets angry, <b>&gt; &lt;</b> eyes and an anger mark.</p><p style=\"margin-top:.8rem\">leave her alone for 5 seconds and she gets sleepy. 10 seconds and she's out cold, Zzz floating up. move the mouse and she wakes up.</p></div>"
    },
    {
        "type": "image",
        "value": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAxMjAwIDY3NSc+PHJlY3Qgd2lkdGg9JzEyMDAnIGhlaWdodD0nNjc1JyBmaWxsPScjMDYyMDJiJy8+PHJlY3QgeD0nMTInIHk9JzEyJyB3aWR0aD0nMTE3NicgaGVpZ2h0PSc2NTEnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzIyZDNlZScgc3Ryb2tlLXdpZHRoPSc0JyBzdHJva2UtZGFzaGFycmF5PScxOCAxMicvPjx0ZXh0IHg9JzYwMCcgeT0nMzMwJyBmaWxsPScjNjdlOGY5JyBmb250LWZhbWlseT0nbW9ub3NwYWNlJyBmb250LXNpemU9JzQ0JyB0ZXh0LWFuY2hvcj0nbWlkZGxlJz5pbWFnZSAyIMK3IGRheTwvdGV4dD48dGV4dCB4PSc2MDAnIHk9JzM4OCcgZmlsbD0nIzA4OTFiMicgZm9udC1mYW1pbHk9J21vbm9zcGFjZScgZm9udC1zaXplPScyOCcgdGV4dC1hbmNob3I9J21pZGRsZSc+cmVwbGFjZSBtZSBpbiB0aGUgcG9zdCBlZGl0b3I8L3RleHQ+PC9zdmc+"
    },
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><p>behind her there's a whole little world made of layers: stars, a moon, hills and petals falling, some of them passing <i>in front</i> of her. every layer moves at a different speed, so it has depth.</p><p style=\"margin-top:.8rem\">I also wanted a FOV effect instead of a plain zoom: she gets bigger and the layers drift further apart from each other, like a lens opening. there's a normal zoom too if you want it.</p><p style=\"margin-top:.8rem\">and there's day and night. a slider goes from night to sunset to day: the stars fade out, the moon goes down while the sun comes up. or you let it run on its own.</p></div>"
    },
    {
        "type": "image",
        "value": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAxMjAwIDY3NSc+PHJlY3Qgd2lkdGg9JzEyMDAnIGhlaWdodD0nNjc1JyBmaWxsPScjMDYyMDJiJy8+PHJlY3QgeD0nMTInIHk9JzEyJyB3aWR0aD0nMTE3NicgaGVpZ2h0PSc2NTEnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzIyZDNlZScgc3Ryb2tlLXdpZHRoPSc0JyBzdHJva2UtZGFzaGFycmF5PScxOCAxMicvPjx0ZXh0IHg9JzYwMCcgeT0nMzMwJyBmaWxsPScjNjdlOGY5JyBmb250LWZhbWlseT0nbW9ub3NwYWNlJyBmb250LXNpemU9JzQ0JyB0ZXh0LWFuY2hvcj0nbWlkZGxlJz5pbWFnZSAzIMK3IHBhbGV0dGVzIC8gb3B0aW9uczwvdGV4dD48dGV4dCB4PSc2MDAnIHk9JzM4OCcgZmlsbD0nIzA4OTFiMicgZm9udC1mYW1pbHk9J21vbm9zcGFjZScgZm9udC1zaXplPScyOCcgdGV4dC1hbmNob3I9J21pZGRsZSc+cmVwbGFjZSBtZSBpbiB0aGUgcG9zdCBlZGl0b3I8L3RleHQ+PC9zdmc+"
    },
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><p>the same scene also comes in 4 color palettes (purple, mint, fire and snow). same drawing, totally different mood. I'm abusing that for clips.</p></div>"
    },
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><p>she dances too. load a song, tell her where the first beat is (or just tap the tempo) and she moves on the BPM: the head drops on the beat, and the hair and that little loose strand on top swing a bit late.</p><p style=\"margin-top:.8rem\">that one is for the people who make music. I make music too, so I had to.</p></div>"
    },
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><div style=\"border:2px dashed #0891b2;background:#06202b;color:#67e8f9;padding:3rem 1rem;text-align:center;font-family:monospace\">video goes here<br><span style=\"font-size:.8em;color:#0891b2\">add a video block in the post editor and delete this box</span></div></div>"
    },
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><p>now the honest part: right now she's drawn in code, just placeholder pixels. the next step is the scary one, I'm going to draw her myself.</p><p style=\"margin-top:.8rem\">the scene is already split in layers (hair, face, eyes, mouth, fringe...) and each one is a PNG. so I draw in Aseprite, save over the placeholder and she updates.</p><p style=\"margin-top:.8rem\">after that comes the reason all this exists: a place for my art. I'm thinking about opening commissions, and I have a few ideas for tools around it, like a board that shows how many slots are open and a price calculator. nothing built yet, just ideas I want to try.</p></div>"
    },
    {
        "type": "embed",
        "value": "<div style=\"text-align:left;font-weight:400;line-height:1.7\"><p>I post clips of her on Instagram: <a style=\"color:#22d3ee;text-decoration:underline\" href=\"https://www.instagram.com/\" target=\"_blank\" rel=\"noopener noreferrer\">instagram</a>.</p><p style=\"margin-top:.8rem\">if you have an idea for what she should do next, leave it on the <a style=\"color:#22d3ee;text-decoration:underline\" href=\"/mural\">mural</a>.</p></div>"
    }
]$content$::jsonb
);
