
export interface VehicleImage {
    url: string
    publicId: string
}

export class ImagesUrl {

    // private _value: string[];
    private _value: VehicleImage[];

    constructor(
        // value: string[]
        value: VehicleImage[]
    ) {

        this._value = [...value];

        if (
            this._value.length < 1 ||
            this._value.length > 4 ||
            this._value.some(item => !item.url.trim() || !item.publicId.trim())
        ) {
            throw new Error("Vehicle must have between 1 and 4 valid images.");
        }

        const imageRegex = /\.(jpg|png)$/i;


        for (let i = 0; i < this._value.length; i++) {
            if (!imageRegex.test(this._value[i].url.trim())) {
                throw new Error("Only JPG and PNG images are allowed.");
            }
        }

    }

    get value(): VehicleImage[] {
        return this._value.map(image => ({ ...image }));
    }

    public removeImages(publicId: string[]): void {

        if (publicId.length === 0) {
            throw new Error("Not Images provide.");
        }

        if (this._value.length - publicId.length < 1) {
            throw new Error("At least one image must be maintained.");
        }

        if (new Set(publicId).size !== publicId.length) {
            throw new Error("Duplicate images are not allowed.");
        }

        const url = this._value.map((image) => image.publicId);

        for (const image of publicId) {
            if (!url.includes(image)) {
                throw new Error("Image not found.");
            }
        }

        this._value = this._value.filter(
            image => !publicId.includes(image.publicId)
        );

    }


    public addImages(input: VehicleImage[]): void {

        if (input.length === 0) {
            throw new Error("No images provided.");
        }

        if (input.length > 4) {
            throw new Error("There cannot be more than 4 images");
        }

        if (this._value.length + input.length > 4) {
            throw new Error("The number of images exceeds the limit; please delete some.");
        }

        const imageRegex = /\.(jpg|png)$/i;

        for (const image of input) {
            if (!image.url.trim() || !image.publicId.trim()) {
                throw new Error("Invalid image data.");
            }

            if (!imageRegex.test(image.url.trim())) {
                throw new Error("Only JPG and PNG images are allowed.");
            }
        }

        const valuePublicId = this._value.map((item) => item.publicId);
        const inputPublicId = input.map((item) => item.publicId);

        if (new Set(inputPublicId).size !== inputPublicId.length) {
            throw new Error("Images are duplicated.");
        }

        for (const publicId of inputPublicId) {
            if (valuePublicId.includes(publicId)) {
                throw new Error("Images are duplicated.");
            }
        }

        for (const image of input) {
            this._value.push({ ...image });
        }

    }
}