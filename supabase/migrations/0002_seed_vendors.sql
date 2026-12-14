-- Seed default laundry vendors: Clinic Clean & Washly
INSERT INTO public.laundry_vendors (nama_laundry, kontak)
VALUES
  ('Clinic Clean', '0812-0000-0001'),
  ('Washly', '0812-0000-0002')
ON CONFLICT DO NOTHING;
