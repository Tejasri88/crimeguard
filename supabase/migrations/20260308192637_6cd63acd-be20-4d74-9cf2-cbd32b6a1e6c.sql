INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-complaints', 'voice-complaints', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Allow public uploads to voice-complaints"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'voice-complaints');

CREATE POLICY "Allow public reads from voice-complaints"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'voice-complaints');