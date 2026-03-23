-- Create a new storage bucket for images if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;

-- Create policies only if they don't exist yet
DO $$
BEGIN
    -- Check if "Authenticated users can upload images" policy exists
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND policyname = 'Authenticated users can upload images'
    ) THEN
        CREATE POLICY "Authenticated users can upload images"
        ON storage.objects
        FOR INSERT
        TO authenticated
        WITH CHECK (bucket_id = 'images');
    END IF;

    -- Check if "Authenticated users can update their own images" policy exists
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND policyname = 'Authenticated users can update their own images'
    ) THEN
        CREATE POLICY "Authenticated users can update their own images"
        ON storage.objects
        FOR UPDATE
        TO authenticated
        USING (bucket_id = 'images' AND owner = auth.uid());
    END IF;

    -- Check if "Authenticated users can delete their own images" policy exists
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND policyname = 'Authenticated users can delete their own images'
    ) THEN
        CREATE POLICY "Authenticated users can delete their own images"
        ON storage.objects
        FOR DELETE
        TO authenticated
        USING (bucket_id = 'images' AND owner = auth.uid());
    END IF;

    -- Check if "Anyone can view images" policy exists
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND policyname = 'Anyone can view images'
    ) THEN
        CREATE POLICY "Anyone can view images"
        ON storage.objects
        FOR SELECT
        TO public
        USING (bucket_id = 'images');
    END IF;
END $$;