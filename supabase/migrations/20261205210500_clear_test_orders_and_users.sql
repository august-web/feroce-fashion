-- Clear test/cancelled checkouts and test user sign-ups from production database.
-- Preserves admin account (ferocefashionff@gmail.com) and real customer accounts.

-- 1. Remove test reviews authored by automated review-test accounts
delete from public.product_reviews
where user_id in (
  '3ad801a9-4c5d-421d-a541-a9d0b8a40900',
  '38fa7e35-df03-4c54-b7f1-821a79d16425',
  'db9d23ae-cdce-4959-93a2-1ca5aeee2651',
  '3220ebbf-5002-4f1a-aee4-7a46af60db6c',
  '9dde53f0-e545-4fb6-a4b6-81f3c1167ca0',
  '8bd8c4d6-c93a-4292-90f9-90285e58e836',
  '7e496e9a-a330-418d-b5a9-d1d4abcf9c4a'
);

-- 2. Remove test push tokens (on delete set null would otherwise orphan them)
delete from public.push_tokens
where user_id in (
  '3ad801a9-4c5d-421d-a541-a9d0b8a40900',
  '38fa7e35-df03-4c54-b7f1-821a79d16425',
  'db9d23ae-cdce-4959-93a2-1ca5aeee2651',
  '3220ebbf-5002-4f1a-aee4-7a46af60db6c',
  '9dde53f0-e545-4fb6-a4b6-81f3c1167ca0',
  '8bd8c4d6-c93a-4292-90f9-90285e58e836',
  '7e496e9a-a330-418d-b5a9-d1d4abcf9c4a'
);

-- 3. Remove the 23 cancelled test checkouts (order_items cascade automatically)
delete from public.orders
where status = 'cancelled'
  and id in (
    'cb630462-4617-45d5-b22f-27bf67700fad',
    'e4f16bde-be48-4abd-84ed-7be4de8f2d1f',
    'a84c2a99-5842-4bd2-9ee2-ebe9471f05bd',
    '09c45c0b-c5b1-451b-8242-5c21131f97e2',
    '59964a1e-1cb8-4adb-af4a-8a23b4f7e653',
    'd1e7d3c7-8c7b-46fe-b8b0-46fefea858ee',
    'db3380fd-3ae5-4927-88f2-b072d4615890',
    'a1f59464-12dd-4851-83e3-9d98ab302f2c',
    'ac09f59b-373b-46d1-b91f-704f4e839ded',
    'f0f4be85-d4da-440f-8ebd-07c795b8a3e5',
    '9848038b-3b0a-47b2-8c4e-8a51b37fae59',
    '532430ad-031a-4f50-9671-883d131b519f',
    'bdaac11b-7684-40b4-96ee-a449ee21d143',
    'd17b6bba-f6ec-4fc2-adf1-dcf7ad4ae5b2',
    '4490c795-7151-4e39-b5d2-69438a66a319',
    'c4bed549-347f-45d7-a44a-221ba8066440',
    'a8fe2fa9-c824-4f2f-8e3f-4b08b72e6831',
    'a2e904d3-673b-4504-900d-03dcc93e5abd',
    '3db6c178-dad5-44de-bd3d-32d3104666df',
    'cffc1e65-27c6-4b64-a6e1-dbb55d079181',
    'c8a611ca-ab5d-4635-a7dc-d9359d75c594',
    '1e57a21a-1f4c-47ae-bfa4-f8454f3ec731',
    'ab5cba38-6026-4708-96da-44f18ae7842a'
  );

-- 4. Remove the 7 test user accounts (cascades to profiles, addresses, wishlists, auth.identities/sessions)
delete from auth.users
where id in (
  '3ad801a9-4c5d-421d-a541-a9d0b8a40900',
  '38fa7e35-df03-4c54-b7f1-821a79d16425',
  'db9d23ae-cdce-4959-93a2-1ca5aeee2651',
  '3220ebbf-5002-4f1a-aee4-7a46af60db6c',
  '9dde53f0-e545-4fb6-a4b6-81f3c1167ca0',
  '8bd8c4d6-c93a-4292-90f9-90285e58e836',
  '7e496e9a-a330-418d-b5a9-d1d4abcf9c4a'
);
