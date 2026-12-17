import officePhotoData from '@/data/office-photos.json'

export interface OfficePhoto {
  name: string
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  focalPoint?: string
}

export const officePhotos: OfficePhoto[] = officePhotoData as OfficePhoto[]
