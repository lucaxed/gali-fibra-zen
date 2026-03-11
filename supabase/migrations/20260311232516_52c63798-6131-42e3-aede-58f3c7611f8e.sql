-- Create contracts table
CREATE TABLE public.contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  nome TEXT NOT NULL,
  apelidos TEXT NOT NULL,
  dni_nie TEXT NOT NULL,
  data_nacemento DATE NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT NOT NULL,
  enderezo TEXT NOT NULL,
  concello TEXT NOT NULL,
  cp TEXT NOT NULL,
  iban TEXT NOT NULL,
  titular_conta TEXT NOT NULL,
  plan_seleccionado TEXT NOT NULL,
  precio_total NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente',
  dni_anverso_url TEXT,
  dni_reverso_url TEXT,
  banco_url TEXT
);

-- Enable RLS
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (public form submission)
CREATE POLICY "Anyone can insert contracts"
  ON public.contracts
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only authenticated users can read (admin)
CREATE POLICY "Authenticated users can read contracts"
  ON public.contracts
  FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated users can update status
CREATE POLICY "Authenticated users can update contracts"
  ON public.contracts
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create storage bucket for contract documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('contracts-docs', 'contracts-docs', true);

-- Allow anyone to upload to contracts-docs
CREATE POLICY "Anyone can upload contract docs"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'contracts-docs');

-- Allow public read access for contract docs
CREATE POLICY "Public read access for contract docs"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'contracts-docs');