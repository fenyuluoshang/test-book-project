import { supabase } from './client'

export function getBucketUrl(bucketName: string, filePath: string): string {
  return supabase.storage.from(bucketName).getPublicUrl(filePath).data.publicUrl
}

export function getBookImageUrl(filePath: string): string {
  if (/^https?:\/\//.test(filePath)) {
    return filePath
  }
  return getBucketUrl('main', filePath)
}