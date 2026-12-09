import { describe, it, expect } from "vitest";
import { ImagesUrl } from "./images.values.object.js";

describe("Test Images Value Object.", () => {

    const input = ["url1.jpg", "url2.png"];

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
                imageUrl: ["url1.jpg", "url2.png", "url3.png", "url4.png", "url5.png"],
                expectedError: "Vehicle must have between 1 and 4 valid images."
            },

            {
                testCase: "Should throw an error if the image extension is anything other than .jpg or .png.",
                imageUrl: ["url1.jpg", "url2.docs"],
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

            images.addImages(["img3.png"]);

            expect(images.value).toEqual(["url1.jpg", "url2.png", "img3.png"]);
        });

        it.each([
            {
                testCase: "Should throw error if image is empty.",
                addImage: [],
                expectedError: "No images provided."
            },

            {
                testCase: "Should throw error if have more than 4 images.",
                addImage: ["url1.jpg", "url2.png", "url3.png", "url4.png", "url5.png"],
                expectedError: "There cannot be more than 4 images"
            },

            {
                testCase: "Should throw an error if the image extension is anything other than .jpg or .png.",
                addImage: ["url1.jpg", "url2.docs"],
                expectedError: "Only JPG and PNG images are allowed."
            },

            {
                testCase: "It should throw an error if the sum of the input and existing values is greater than 4.",
                addImage: ["url1.jpg", "url2.png", "url3.png"],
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

            images.removeImages(["url1.jpg"]);

            expect(images.value).toEqual(["url2.png"]);

        });

        it.each([
            {
                testCase: "Should throw error if input remove image is empty.",
                removeImage: [],
                expectedError: "Not Images provide."
            },

            {
                testCase: "Should throw an error if the sum of the input and existing values is less than 1.",
                removeImage: ["url1.jpg", "url2.png"],
                expectedError: "At least one image must be maintained."
            },
        
            {
                testCase: "Should throw an error if the image is not in value.",
                removeImage: ["url5.jpg"],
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