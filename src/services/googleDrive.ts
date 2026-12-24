import type { CategoryId } from '../types/recipe'

const photoFolderIds: Record<CategoryId, string | undefined> = {
  vegetables: import.meta.env.VITE_GOOGLE_PHOTOS_VEGETABLES_FOLDER_ID as string | undefined,
  meat: import.meta.env.VITE_GOOGLE_PHOTOS_MEAT_FOLDER_ID as string | undefined,
  soup: import.meta.env.VITE_GOOGLE_PHOTOS_SOUPS_FOLDER_ID as string | undefined,
  dessert: import.meta.env.VITE_GOOGLE_PHOTOS_DESSERTS_FOLDER_ID as string | undefined,
  staple: import.meta.env.VITE_GOOGLE_PHOTOS_STAPLES_FOLDER_ID as string | undefined,
  other: import.meta.env.VITE_GOOGLE_PHOTOS_OTHER_FOLDER_ID as string | undefined,
}

export interface UploadedPhoto {
  id: string
  url: string
}

export async function uploadRecipePhoto(file: File, token: string, recipeId: string, categoryId: CategoryId): Promise<UploadedPhoto> {
  const photoFolderId = photoFolderIds[categoryId]
  if (!photoFolderId) throw new Error('缺少此分类的 Google Drive 照片文件夹 ID。请检查部署环境变量。')
  const allowed = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowed.includes(file.type)) throw new Error('请选择 JPEG、PNG 或 WebP 图片。')
  if (file.size > 10 * 1024 * 1024) throw new Error('图片不能超过 10 MB。')

  const metadata = { name: `${recipeId}-${Date.now()}-${file.name}`, mimeType: file.type, parents: [photoFolderId], description: `Family Kitchen recipe ${recipeId}` }
  const boundary = `family_kitchen_${crypto.randomUUID()}`
  const body = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`,
    `--${boundary}\r\nContent-Type: ${file.type}\r\n\r\n`, file,
    `\r\n--${boundary}--`,
  ])
  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,parents&supportsAllDrives=true', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
  if (!response.ok) {
    const error = await response.json().catch(() => undefined) as { error?: { message?: string } } | undefined
    throw new Error(error?.error?.message ?? '上传照片失败。请确认云端账户对照片文件夹有编辑权限。')
  }
  const uploaded = await response.json() as { id: string; parents?: string[] }
  if (!uploaded.parents?.includes(photoFolderId)) throw new Error('照片已上传，但未进入指定分类文件夹。请检查文件夹权限和环境变量。')
  return { id: uploaded.id, url: `https://drive.google.com/thumbnail?id=${uploaded.id}&sz=w1200` }
}
