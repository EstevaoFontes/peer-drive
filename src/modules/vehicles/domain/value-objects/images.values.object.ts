export class ImagesUrl {

    private _value: string[];

    constructor(
        value: string[]
    ) {
        
        this._value = [...value];

        if (
            this._value.length < 1 ||
            this._value.length > 4 ||
            this._value.some(url => !url.trim())
        ) {
            throw new Error("Vehicle must have between 1 and 4 valid images.");
        }

        const imageRegex = /\.(jpg|png)$/i;

        for (const image of this._value) {
            if (!image.trim() || !imageRegex.test(image)) {
                throw new Error("Only JPG and PNG images are allowed.");
            }
        }

    }


    get value(): string[] {
        return [...this._value];
    }

    public removeImages(input: string[]): void {

        if (input.length === 0) {
            throw new Error("Not Images provide.");
        }

        if (this._value.length - input.length < 1) {
            throw new Error("At least one image must be maintained.");
        }

        if (new Set(input).size !== input.length) {
            throw new Error("Duplicate images are not allowed.");
        }

        for (const image of input) {
            if (!this._value.includes(image)) {
                throw new Error("Image not found.");
            }
        }

        for (const images of input) {

            const index = this._value.indexOf(images);

            this._value.splice(index, 1);
        }

    }


    public addImages(input: string[]): void {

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
            if (!image.trim() || !imageRegex.test(image)) {
                throw new Error("Only JPG and PNG images are allowed.");
            }
        }

        for (const image of input) {
            this._value.push(image);
        }

    }
}