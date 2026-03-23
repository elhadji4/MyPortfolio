/*
  # Create storage bucket for images

  1. New Storage Bucket
    - `images` bucket for storing profile pictures and other images
  2. Security
    - Enable public access for the bucket
    - Add policies for authenticated users to upload and manage images
    - Allow anonymous users to view images
*/

-- Create a new storage bucket for images
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload files to the images bucket
CREATE POLICY "Authenticated users can upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'images');

-- Allow authenticated users to update their own files
CREATE POLICY "Authenticated users can update their own images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'images' AND owner = auth.uid());

-- Allow authenticated users to delete their own files
CREATE POLICY "Authenticated users can delete their own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'images' AND owner = auth.uid());

-- Allow anyone to read files from the images bucket
CREATE POLICY "Anyone can view images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'images');