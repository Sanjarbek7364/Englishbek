alter table englishbek_private.mobile_keys enable row level security;
alter table englishbek_private.mobile_best enable row level security;
revoke all on englishbek_private.mobile_keys,englishbek_private.mobile_best from public,anon,authenticated;
revoke execute on function englishbek_private.guard_legacy() from public,anon,authenticated;