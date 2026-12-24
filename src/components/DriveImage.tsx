import { createContext, useContext, useEffect, useState } from 'react'

const DriveAccessTokenContext = createContext<string | undefined>(undefined)

export const DriveAccessTokenProvider = DriveAccessTokenContext.Provider

export const useDriveAccessToken = () => useContext(DriveAccessTokenContext)

export function DriveImage({ fileId, src, alt, className }: { fileId?: string; src: string; alt: string; className?: string }) {
  const accessToken = useDriveAccessToken()
  const [imageUrl, setImageUrl] = useState(src)

  useEffect(() => {
    if (!fileId || !accessToken) {
      setImageUrl(src)
      return
    }

    let objectUrl = ''
    let cancelled = false
    void fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).then(async (response) => {
      if (!response.ok) throw new Error('Unable to load Drive image')
      objectUrl = URL.createObjectURL(await response.blob())
      if (!cancelled) setImageUrl(objectUrl)
    }).catch(() => {
      if (!cancelled) setImageUrl(src)
    })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [accessToken, fileId, src])

  return <img className={className} src={imageUrl} alt={alt} />
}
