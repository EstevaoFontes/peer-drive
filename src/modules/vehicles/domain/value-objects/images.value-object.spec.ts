import { describe, it, expect } from "vitest";
import { ImagesUrl } from "./images.values.object.js";

describe("Test Images Value Object.", () => {

    const input = [
        {
            url: "images1.jpg",
            publicId: "id-image1"
        },
        {
            url: "images2.png",
            publicId: "id-image2"
        }
    ];

    describe("Create a new Instance of Images.", () => {

        it("Should create a instance sussccesfuly.", () => {

            const images = new ImagesUrl(input);

            expect(images.value).toEqual(input);
        });

        it.each([
            {
                testCase: "Should throw error if image is empty.",
                imageUrl: [],
                expectedError: "Vehicle must have between 1 and 4 valid images."
            },

            {
                testCase: "Should throw error if have more than 4 images.",
                imageUrl: [
                    { url: "url1.jpg", publicId: "id-image1" },
                    { url: "url2.png", publicId: "id-image2" },
                    { url: "url3.png", publicId: "id-image3" },
                    { url: "url4.png", publicId: "id-image4" },
                    { url: "url5.png", publicId: "id-image5" }
                ],
                expectedError: "Vehicle must have between 1 and 4 valid images."
            },

            {
                testCase: "Should throw an error if the image extension is anything other than .jpg or .png.",
                imageUrl: [
                    { url: "url1.docs", publicId: "id-image1" },
                    { url: "url2.png", publicId: "id-image2" },
                ],
                expectedError: "Only JPG and PNG images are allowed."
            },
        ])("$testCase", ({ imageUrl, expectedError }) => {

            expect(() => {
                new ImagesUrl(imageUrl);
            }).toThrow(expectedError);

        });

    });


    describe("Test add vehicle images.", () => {

        it("Should add new vehicle images", () => {

            const images = new ImagesUrl(input);

            images.addImages([{ url: "img3.png", publicId: "id-image3" }]);

            expect(images.value).toEqual([
                {
                    url: "images1.jpg",
                    publicId: "id-image1"
                },
                {
                    url: "images2.png",
                    publicId: "id-image2"
                },
                {
                    url: "img3.png",
                    publicId: "id-image3"
                }
            ]);
        });

        it.each([
            {
                testCase: "Should throw error if image is empty.",
                addImage: [],
                expectedError: "No images provided."
            },

            {
                testCase: "Should throw error if have more than 4 images.",
                addImage: [
                    { url: "url1.jpg", publicId: "id-image1" },
                    { url: "url2.png", publicId: "id-image2" },
                    { url: "url3.png", publicId: "id-image3" },
                    { url: "url4.png", publicId: "id-image4" },
                    { url: "url5.png", publicId: "id-image5" }
                ],
                expectedError: "There cannot be more than 4 images"
            },

            {
                testCase: "Should throw an error if the image extension is anything other than .jpg or .png.",
                addImage: [
                    { url: "url1.docs", publicId: "id-image1" },
                    { url: "url2.png", publicId: "id-image2" },
                ],
                expectedError: "Only JPG and PNG images are allowed."
            },

            {
                testCase: "It should throw an error if the sum of the input and existing values is greater than 4.",
                addImage: [
                    { url: "url1.jpg", publicId: "id-image1" },
                    { url: "url2.png", publicId: "id-image2" },
                    { url: "url3.png", publicId: "id-image3" },
                ],
                expectedError: "The number of images exceeds the limit; please delete some."
            },
        ])("$testCase", ({ addImage, expectedError }) => {

            const images = new ImagesUrl(input);

            expect(() => {
                images.addImages(addImage);
            }).toThrow(expectedError);

        });
    });


    describe("Test Remove Images.", () => {

        it("Should remove image.", () => {

            const images = new ImagesUrl(input);

            images.removeImages(["id-image1"]);

            expect(images.value).toEqual([
                {
                    url: "images2.png",
                    publicId: "id-image2"
                }
            ]);

        });

        it.each([
            {
                testCase: "Should throw error if input remove image is empty.",
                removeImage: [],
                expectedError: "Not Images provide."
            },

            {
                testCase: "Should throw an error if the sum of the input and existing values is less than 1.",
                removeImage: ["image-id-1", "image-id-2"],
                expectedError: "At least one image must be maintained."
            },

            {
                testCase: "Should throw an error if the image is not in value.",
                removeImage: ["image-id-5"],
                expectedError: "Image not found."
            },

        ])("$testCase", ({ removeImage, expectedError }) => {

            const images = new ImagesUrl(input);

            expect(() => {
                images.removeImages(removeImage);
            }).toThrow(expectedError);

        });

    });

});