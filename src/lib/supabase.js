import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in .env');
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const SUPABASE_URL = supabaseUrl;
export const SUPABASE_KEY = supabaseKey;

/**
 * Helper to invoke our authenticated manage-users Edge Function cleanly.
 */
export async function invokeManageUsers(payload) {
  const { data, error } = await supabase.functions.invoke('manage-users', {
    body: payload,
  });
  if (error) {
    // Attempt to read server error message when returned
    let message = error.message || 'Request failed';
    try {
      const ctx = error.context;
      if (ctx && typeof ctx.json === 'function') {
        const parsed = await ctx.json();
        if (parsed?.error) message = parsed.error;
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

/**
 * Upload an image data URL or File to public steadfast-avatars bucket.
 */
export async function uploadAvatarFile(dataUrlOrFile, folder = 'profiles') {
  if (!dataUrlOrFile) return null;
  if (typeof dataUrlOrFile === 'string' && !dataUrlOrFile.startsWith('data:')) {
    return dataUrlOrFile;
  }
  let blob;
  let ext = 'jpg';
  if (typeof dataUrlOrFile === 'string') {
    const res = await fetch(dataUrlOrFile);
    blob = await res.blob();
    ext = blob.type.includes('png') ? 'png' : 'jpg';
  } else {
    blob = dataUrlOrFile;
    ext = blob.name?.split('.').pop()?.toLowerCase() || 'jpg';
  }
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('steadfast-avatars')
    .upload(path, blob, { upsert: true, contentType: blob.type || 'image/jpeg' });
  if (error) throw error;
  const { data } = supabase.storage.from('steadfast-avatars').getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Upload a real document file to private steadfast-documents bucket.
 */
export async function uploadDocumentFile(file) {
  if (!file) return null;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = safeName.split('.').pop()?.toLowerCase() || '';
  const mimeMap = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    txt: 'text/plain',
  };
  const contentType = file.type || mimeMap[ext] || 'application/octet-stream';
  const path = `batches/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage
    .from('steadfast-documents')
    .upload(path, file, { upsert: true, contentType });
  if (error) throw error;
  return path;
}

/**
 * Generate a short-lived signed URL to download or preview a private document.
 */
export async function getDocumentSignedUrl(storagePath, expiresIn = 300) {
  if (!storagePath) return null;
  const { data, error } = await supabase.storage
    .from('steadfast-documents')
    .createSignedUrl(storagePath, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}
