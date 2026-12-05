/**
 * One-time cleanup script to remove cancelled test checkouts and test sign-up
 * accounts from Supabase while preserving the admin account and real customers.
 * Run from project root: node scripts/clear-test-data.js
 */
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const vars = {};
try {
  const env = fs.readFileSync('.env.local', 'utf8');
  env.split('\n').forEach((line) => {
    const idx = line.indexOf('=');
    if (idx > 0) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
      if (k && v) vars[k] = v;
    }
  });
} catch {
  // Optional if already provided via environment
}

const url = vars.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = vars.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const TEST_USER_IDS = [
  '3ad801a9-4c5d-421d-a541-a9d0b8a40900', // revchk_1789329113@example.com
  '38fa7e35-df03-4c54-b7f1-821a79d16425', // rev_1789327772082@example.com
  'db9d23ae-cdce-4959-93a2-1ca5aeee2651', // rev_1789327714920@example.com
  '3220ebbf-5002-4f1a-aee4-7a46af60db6c', // rev_1789327635599@example.com
  '9dde53f0-e545-4fb6-a4b6-81f3c1167ca0', // rev_1789327567699@example.com
  '8bd8c4d6-c93a-4292-90f9-90285e58e836', // rev_1789327547843@example.com
  '7e496e9a-a330-418d-b5a9-d1d4abcf9c4a', // customer@ferocefashionff.com (Test Customer)
  'c8772e84-7b88-42fb-b1ef-777ffe7dc3f9', // adellenunya@gmail.com (Nunya Gavu)
  '53afc948-f751-47bf-bf7f-230571bce806', // fred@gmail.com (Fred)
  'dcabce6c-69e7-4f22-b9a6-8e0246bb1627', // augustinechima17@gmail.com (Augustine Chima)
];

const TEST_ORDER_IDS = [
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
  'ab5cba38-6026-4708-96da-44f18ae7842a',
];

async function main() {
  const { data: deletedReviews, error: revErr } = await supabase
    .from('product_reviews')
    .delete()
    .in('user_id', TEST_USER_IDS)
    .select('id');
  if (revErr) throw revErr;
  console.log(`Deleted test product_reviews: ${deletedReviews?.length ?? 0}`);

  const { data: deletedTokens, error: tokErr } = await supabase
    .from('push_tokens')
    .delete()
    .in('user_id', TEST_USER_IDS)
    .select('id');
  if (tokErr) throw tokErr;
  console.log(`Deleted test push_tokens: ${deletedTokens?.length ?? 0}`);

  const { data: deletedOrders, error: ordErr } = await supabase
    .from('orders')
    .delete()
    .eq('status', 'cancelled')
    .in('id', TEST_ORDER_IDS)
    .select('id');
  if (ordErr) throw ordErr;
  console.log(`Deleted cancelled test orders: ${deletedOrders?.length ?? 0}`);

  let deletedUsers = 0;
  for (const userId of TEST_USER_IDS) {
    const { error } = await supabase.auth.admin.deleteUser(userId);
    if (error && error.status !== 404) {
      throw error;
    }
    if (!error) deletedUsers += 1;
  }
  console.log(`Deleted test auth users/profiles: ${deletedUsers}`);
}

main().catch((err) => {
  console.error('Cleanup failed:', err);
  process.exit(1);
});
