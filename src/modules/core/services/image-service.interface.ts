interface ImageInput{
    buffer: Buffer
    mimetype: string
}

interface UploadedImages{
    url: string
    publicId: string
}

export interface IImageService {
    save(input: ImageInput[]): Promise<UploadedImages[]>
    remove(publicId: string[]): Promise<boolean>
}

export const IMAGE_SERVICE_TOKEN = Symbol("IImageService");