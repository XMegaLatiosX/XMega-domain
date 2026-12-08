-- A cover (thumbnail) for every project, chosen in the project editor. Paste into Supabase > SQL Editor > Run (once). Safe to run again.
-- projects.thumbnail: the link of the picture shown on the projects page. Empty = the page uses the first image of the project.

alter table public.projects add column if not exists thumbnail text;

-- the documentation project keeps the print of the visualizer it already had
update public.projects
set thumbnail = 'https://fwldimnufoblhdsflkrm.supabase.co/storage/v1/object/public/blog_media/fc7866f3-c892-427f-a2f6-2541995686db/thumbnail.png'
where url_title = 'website-documentation' and thumbnail is null;
