with input as (select :at::text as at)
insert into entries (date, body, created_at, updated_at)
select :date::text, :body::text, at, at from input where true
on conflict (date) do update set body = excluded.body, updated_at = excluded.updated_at
