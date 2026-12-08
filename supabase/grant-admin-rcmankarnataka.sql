-- Run after creating and confirming this account in Supabase Auth.
insert into public.admin_users (user_id)
select id
from auth.users
where lower(email) = lower('rczonekarnataka@gmail.com')
on conflict do nothing;

-- Confirm that the account was granted admin access.
select users.id as user_id, users.email
from auth.users as users
join public.admin_users as admins on admins.user_id = users.id
where lower(users.email) = lower('rczonekarnataka@gmail.com');
