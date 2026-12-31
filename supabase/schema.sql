-- ============================================================
-- Printed For You (2027 Keepsake) — Supabase Production Schema
-- Paste this whole file into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- 1. Gift cards table (private random ID + hashed sender edit key)
create table if not exists public.gift_cards (
  id text primary key,
  edit_key_hash text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gift_cards_created_at_idx
  on public.gift_cards (created_at desc);

-- 2. Optional Topmate access codes table (stops unpaid link sharing)
create table if not exists public.access_codes (
  code text primary key,
  buyer_email text,
  max_uses integer not null default 3 check (max_uses > 0),
  used_count integer not null default 0 check (used_count >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Lock down direct anonymous client access (our Next.js API uses service role)
alter table public.gift_cards enable row level security;
alter table public.access_codes enable row level security;

-- Ensure server service_role always has access even when auto-grant is disabled
grant all privileges on table public.gift_cards to service_role;
grant all privileges on table public.access_codes to service_role;

-- 4. Atomic RPC: claim an access code safely with zero race conditions
create or replace function public.claim_access_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_row public.access_codes%rowtype;
begin
  if v_code = '' then
    return jsonb_build_object('ok', false, 'error', 'Please enter your order access code.');
  end if;

  update public.access_codes
  set used_count = used_count + 1
  where code = v_code
    and active = true
    and used_count < max_uses
  returning * into v_row;

  if found then
    return jsonb_build_object(
      'ok', true,
      'code', v_row.code,
      'remaining', greatest(0, v_row.max_uses - v_row.used_count)
    );
  end if;

  select * into v_row from public.access_codes where code = v_code;
  if not found or not v_row.active then
    return jsonb_build_object('ok', false, 'error', 'Invalid access code. Please double-check your order.');
  end if;

  return jsonb_build_object('ok', false, 'error', 'This access code has already reached its usage limit.');
end;
$$;

revoke all on function public.claim_access_code(text) from public, anon, authenticated;
grant execute on function public.claim_access_code(text) to service_role;

-- 5. Atomic RPC: update ONE Bucket List item inside payload JSONB without overwriting others
create or replace function public.set_bucket_item_choice(
  p_card_id text,
  p_item_id text,
  p_choice text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payload jsonb;
begin
  if p_choice not in ('pending', 'yes', 'later') then
    raise exception 'Invalid choice value';
  end if;

  update public.gift_cards
  set
    payload = jsonb_set(
      payload,
      '{bucketList}',
      coalesce(
        (
          select jsonb_agg(
            case
              when elem->>'id' = p_item_id
                then jsonb_set(elem, '{choice}', to_jsonb(p_choice), true)
              else elem
            end
          )
          from jsonb_array_elements(payload->'bucketList') as elem
        ),
        payload->'bucketList'
      ),
      true
    ),
    updated_at = now()
  where id = p_card_id
  returning payload into v_payload;

  return v_payload;
end;
$$;

revoke all on function public.set_bucket_item_choice(text, text, text) from public, anon, authenticated;
grant execute on function public.set_bucket_item_choice(text, text, text) to service_role;

-- ============================================================
-- HELPFUL ADMIN SNIPPETS (run separately when needed)
-- ============================================================

-- Generate 50 unique Topmate codes (each usable up to 3 times):
-- insert into public.access_codes (code, max_uses)
-- select 'NY27-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)), 3
-- from generate_series(1, 50)
-- on conflict do nothing;

-- View unused codes to paste into Topmate:
-- select code, max_uses, used_count from public.access_codes where active = true order by created_at desc;

-- Delete a card row (also delete its folder in Storage -> gift-media/<card_id>):
-- delete from public.gift_cards where id = 'CARD_ID_HERE';
