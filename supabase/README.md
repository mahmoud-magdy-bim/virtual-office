# Supabase backend (phase 1)

Project: nakheel-office
Ref: ggxstcmxgauphypjrzmy
Region: eu-central-1 (Frankfurt), Nano compute, Free plan
URL: https://ggxstcmxgauphypjrzmy.supabase.co

- `schema.sql` — profiles, departments, employees, clients, projects, project_members,
  tasks, deliverables, activity_log, with row level security on every table.
- Grants: `authenticated` gets table rights; `anon` gets none, so nothing is readable
  without signing in. RLS then decides which rows each role sees.
- The browser only ever holds the publishable key. The secret key stays out of the app
  and out of this repo.
- The database password is in the user's vault ("Supabase DB - nakheel-office"), never here.
