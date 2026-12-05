-- Remove remaining developer/test customer accounts (Nunya Gavu, Fred, Augustine Chima)
-- Preserves admin account (ferocefashionff@gmail.com) and real customers (ieishahaynes247@gmail.com, yahnalyles9@gmail.com).

delete from public.product_reviews
where user_id in (
  'c8772e84-7b88-42fb-b1ef-777ffe7dc3f9', -- adellenunya@gmail.com
  '53afc948-f751-47bf-bf7f-230571bce806', -- fred@gmail.com
  'dcabce6c-69e7-4f22-b9a6-8e0246bb1627'  -- augustinechima17@gmail.com
);

delete from public.push_tokens
where user_id in (
  'c8772e84-7b88-42fb-b1ef-777ffe7dc3f9',
  '53afc948-f751-47bf-bf7f-230571bce806',
  'dcabce6c-69e7-4f22-b9a6-8e0246bb1627'
);

delete from auth.users
where id in (
  'c8772e84-7b88-42fb-b1ef-777ffe7dc3f9',
  '53afc948-f751-47bf-bf7f-230571bce806',
  'dcabce6c-69e7-4f22-b9a6-8e0246bb1627'
);
