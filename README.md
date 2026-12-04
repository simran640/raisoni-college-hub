# Enabling public question uploads (one-time setup)

The site is static, so uploads need a shared backend to reach all students. Configure Supabase once; do **not** put a service-role key in the website. Public students use only the project's anon/publishable key. New submissions are marked `pending` and only appear publicly after a moderator approves them.

## 1. Create Supabase resources

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run the SQL below.
3. In **Project Settings → API**, copy the Project URL and anon/publishable key.
4. Edit `config.js` in this repository and fill in `supabaseUrl` and `supabaseAnonKey`. Save/commit the change. These browser values are public by design; never use the service-role key.

```sql
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  branch_code text not null,
  branch_name text not null,
  semester integer not null check (semester between 1 and 6),
  subject text not null check (char_length(subject) between 1 and 120),
  resource_type text not null check (resource_type in ('PYQ','Important Questions','Mid Semester','End Semester')),
  year integer not null check (year between 2000 and 2030),
  file_path text,
  file_name text,
  question_text text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  constraint resource_has_content check (file_path is not null or question_text is not null)
);

alter table public.resources enable row level security;
create policy "Anyone can submit resources" on public.resources
  for insert to anon, authenticated with check (status = 'pending');
create policy "Anyone can read approved resources" on public.resources
  for select to anon, authenticated using (status = 'approved');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('question-files', 'question-files', true, 10485760, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = excluded.allowed_mime_types;

create policy "Anyone can upload question files" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'question-files');
```

If you already created policies with these names, don't run the policy statements a second time; remove the existing policy in Supabase or rename the policy first.

## 2. Review incoming submissions

In Supabase **Table Editor → resources**, inspect rows with `status = pending`. Change a suitable row's status to `approved` to show it in the public site, or `rejected` to keep it hidden. Review files and text before approving. To remove an uploaded file, delete its object from the `question-files` bucket as well as the associated row.

## 3. Publish and share

Commit the `config.js` settings, wait for GitHub Pages to redeploy, then share:

`https://simran640.github.io/raisoni-college-hub/`

Uploads are not public until reviewed. Anonymous uploads can attract spam and use storage; check the moderation queue and storage usage regularly. Add CAPTCHA/rate limiting if the site gets unwanted submissions.
