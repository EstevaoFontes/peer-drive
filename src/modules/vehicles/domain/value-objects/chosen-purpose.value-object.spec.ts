import { describe, it, expect } from "vitest";
import { ChonsenPurpose } from "./chosen-purpose.value-object.js";
import { rentalPurpose } from "../enums/rental-purpose.enum.js";
import { vehicleType } from "../enums/vehicle-types.enum.js";

describe("Test Chonse Purpose Value Object.", () => {

    const input = [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES];

    describe("Create a new instance of Chosen Purpose.", () => {

        it("Should create a successfully instance of Chosen Purpose.", () => {

            const purpose = new ChonsenPurpose(vehicleType.CAR, input);

            expect(purpose.value).toEqual(input);

        });

        it.each([
            {
                testCase: "Should throw error if purpose is empty.",
                purpose: [],
                expectedError: "At least one rental purpose must be selected."
            },

            {
                testCase: "Should throw error if purpose duplicated.",
                purpose: [rentalPurpose.APP_RIDES, rentalPurpose.APP_RIDES],
                expectedError: "Duplicate rental purposes are not allowed."
            },

            {
                testCase: "Should throw an error if purpose type is not accepted",
                purpose: ["Travel" as rentalPurpose],
                expectedError: "This type of purpose is not accepted."
            },
        ])("$testCase", ({ purpose, expectedError }) => {

            expect(() => {
                new ChonsenPurpose(vehicleType.CAR, purpose);
            }).toThrow(expectedError);

        });
    });

    describe("Test accepts purpose.", () => {

        it("Should accept rental purpose.", () => {
            const purpose = new ChonsenPurpose(vehicleType.CAR, input);

            expect(purpose.accepts(rentalPurpose.APP_RIDES)).toEqual(true);

        });

        it("Should reject rental purpose.", () => {

            const purpose = new ChonsenPurpose(vehicleType.CAR, input);

            expect(purpose.accepts(rentalPurpose.CONSTRUCTION)).toEqual(false);

        });

    });


    describe("Test add purpose.", () => {

        it("Should included new purpose.", () => {
            const purpose = new ChonsenPurpose(vehicleType.CAR, input);

            purpose.addPurpose([rentalPurpose.TOUR]);

            expect(purpose.value).toEqual([rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR]);
        });

        it.each([
            {
                testCase: "Should throw error if purpose is empty.",
                addPurpose: [],
                expectedError: "No purposes provided."
            },

            {
                testCase: "Should throw error if purpose duplicated.",
                addPurpose: [rentalPurpose.TOUR, rentalPurpose.TOUR],
                expectedError: "Duplicate purposes are not allowed."
            },

            {
                testCase: "Should throw an error if purpose has alredy been added.",
                addPurpose: [rentalPurpose.APP_RIDES],
                expectedError: "This purpose has already been added."
            },

            {
                testCase: "Should throw an error if purpose type is not accepted",
                addPurpose: ["Travel" as rentalPurpose],
                expectedError: "Purpose is not accepted."
            },

            {
                testCase: "Should throw an error if vehicle type does not accepted purpose.",
                addPurpose: [rentalPurpose.CONSTRUCTION],
                expectedError: "This vehicle type does not accept this purpose."
            }
        ])("$testCase", ({ addPurpose, expectedError }) => {

            const purpose = new ChonsenPurpose(vehicleType.CAR, input);

            expect(() => {
                purpose.addPurpose(addPurpose);
            }).toThrow(expectedError);

        });
    });

    describe("Remove Purpose.", () => {
        it("Should Remove Purpose.", () => {

            const purpose = new ChonsenPurpose(vehicleType.CAR, input);

            purpose.removePurpose([rentalPurpose.APP_RIDES]);

            expect(purpose.value).toEqual([rentalPurpose.DELIVERIES]);
        });


        it.each([
            {
                testCase: "Should throw error if purpose is empty.",
                removePurpose: [],
                expectedError: "No Purpose provided."
            },

            {
                testCase: "Should throw error if purpose duplicated.",
                removePurpose: [rentalPurpose.TOUR, rentalPurpose.TOUR],
                expectedError: "Duplicate Purposes are not allowed."
            },

            {
                testCase: "Should throw an error if purpose has alredy been added.",
                removePurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES],
                expectedError: "At least one Purpose must be maintained."
            },

            {
                testCase: "Should throw an error if purpose type is not accepted",
                removePurpose: ["Travel" as rentalPurpose],
                expectedError: "Purpose not found."
            },
        ])("$testCase", ({ removePurpose, expectedError }) => {

            const purpose = new ChonsenPurpose(vehicleType.CAR, input);

            expect(() => {
                purpose.removePurpose(removePurpose);
            }).toThrow(expectedError);
        });

    });

});