import { describe, it, expect } from "vitest";
import { Vehicle } from "./vehicle.entity.js";
import { UserId } from "../../../users/domain/value-objects/id-create.value-objects.js";
import { vehicleType } from "../enums/vehicle-types.enum.js";
import { ChonsenPurpose } from "../value-objects/chosen-purpose.value-object.js";
import { rentalPurpose } from "../enums/rental-purpose.enum.js";
import { ImagesUrl } from "../value-objects/images.values.object.js";
import { VehicleId } from "../value-objects/vehicle-id.value-objects.js";

describe("Test Vehicle entity.", () => {

    const newVehicle = {
        ownerId: new UserId(),
        type: vehicleType.CAR,
        model: "KA",
        brand: "Ford",
        year: 2014,
        dailyRate: 130,
        imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
        chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
        addressId: null
    };

    describe("Test Creation Vehicle", () => {


        it("Should create a new Vehicle instance.", () => {

            const vehicle = Vehicle.createVehicle(newVehicle);

            expect(vehicle).toBeInstanceOf(Vehicle);

            expect(vehicle.id).toBeInstanceOf(VehicleId);
            expect(vehicle.id).toBeDefined();

            expect(vehicle.ownerId).toBeInstanceOf(UserId);
            expect(vehicle.ownerId).toBeDefined();

            expect(vehicle.type).toEqual("CAR");
            expect(typeof vehicle.type).toBe("string");

            expect(typeof vehicle.model).toBe("string");
            expect(vehicle.model).toEqual("KA");

            expect(typeof vehicle.year).toBe("number");
            expect(vehicle.year).toEqual(2014);

            expect(typeof vehicle.dailyRate).toBe("number");
            expect(vehicle.dailyRate).toEqual(130);

            expect(vehicle.imageUrl.value).toEqual([{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }]);
            expect(vehicle.imageUrl).toBeInstanceOf(ImagesUrl);

            expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES]);
            expect(vehicle.chosenPurpose).toBeInstanceOf(ChonsenPurpose);
        });

        it.each([
            {
                testCase: "Should throw error if owner-id is empty.",
                ownerId: undefined as unknown as UserId,
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 2014,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Owner is required."
            },

            {
                testCase: "Should throw error if wrong type.",
                ownerId: new UserId(),
                type: "CARRETA" as vehicleType,
                model: "KA",
                brand: "Ford",
                year: 2014,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Invalid vehicle type."
            },

            {
                testCase: "Should throw error if model is empty.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "",
                brand: "Ford",
                year: 2014,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Model is required."
            },

            {
                testCase: "Should throw error if brand is empty.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "",
                year: 2014,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Brand is required."
            },

            {
                testCase: "Should throw error if year is minor or euqual 0.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 0,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Invalid vehicle year."
            },

            {
                testCase: "Should throw error if year is not a integer.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 100.20,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Invalid vehicle year."
            },

            {
                testCase: "Should throw error if image is empty.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 100,
                dailyRate: 130,
                imageUrl: [],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Vehicle must have between 1 and 4 valid images."
            },

            {
                testCase: "Should throw error if have more than 4 images.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 100,
                dailyRate: 130,
                imageUrl: [
                    { url: "url1.jpg", publicId: "id1" },
                    { url: "url2.png", publicId: "id2" },
                    { url: "url3.png", publicId: "id3" },
                    { url: "url4.png", publicId: "id4" },
                    { url: "url5.png", publicId: "id5" }
                ],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Vehicle must have between 1 and 4 valid images."
            },

            {
                testCase: "Should throw an error if the image extension is anything other than .jpg or .png.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 100,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.docs", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR, rentalPurpose.DELIVERIES],
                addressId: null,
                expectedError: "Only JPG and PNG images are allowed."
            },

            {
                testCase: "Should throw an error if Chosen Purpose is empty.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 100,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [],
                addressId: null,
                expectedError: "At least one rental purpose must be selected."
            },

            {
                testCase: "Should throw an error if Chosen Purpose is not accepted.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 100,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: ["Travel" as rentalPurpose],
                addressId: null,
                expectedError: "This type of purpose is not accepted."
            },

            {
                testCase: "Should throw an error if vehicle type not accepeted chosen purpose.",
                ownerId: new UserId(),
                type: vehicleType.CAR,
                model: "KA",
                brand: "Ford",
                year: 100,
                dailyRate: 130,
                imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
                chosenPurpose: [rentalPurpose.CONSTRUCTION],
                addressId: null,
                expectedError: "This vehicle type does not accept this purpose."
            },


        ])("$testCase", ({ ownerId, type, model, brand, year, dailyRate, imageUrl, chosenPurpose, expectedError, addressId }) => {

            expect(() => {
                Vehicle.createVehicle({ ownerId, type, model, brand, year, dailyRate, imageUrl, chosenPurpose, addressId });
            }).toThrow(expectedError);

        });

    });


    describe("Test Rent Vehicle", () => {

        it("Should Rented Vehicle.", () => {

            const vehicle = Vehicle.createVehicle(newVehicle);

            vehicle.rent();

            expect(vehicle.isAvailable).toEqual(false);

        });


        it("Should throw error if vehicle is not enable to rented.", () => {

            const vehicle = Vehicle.createVehicle(newVehicle);

            vehicle.disableRental();

            expect(() => vehicle.rent()).toThrow(
                "This vehicle is not enabled for rental."
            );

            expect(vehicle.isAvailable).toEqual(true);
            expect(vehicle.isRentalEnabled).toEqual(false);

        });


        it("Should throw error if vehicle is already rented.", () => {

            const vehicle = Vehicle.createVehicle(newVehicle);

            vehicle.rent();

            expect(() => vehicle.rent()).toThrow(
                "This Vehicle is already rented."
            );

            expect(vehicle.isAvailable).toEqual(false);
            expect(vehicle.isRentalEnabled).toEqual(true);

        });

    });


    describe("Test Return Vehicle.", () => {
        it("Should Return Vehicle.", () => {

            const vehicle = Vehicle.createVehicle(newVehicle);

            vehicle.rent();

            vehicle.returnVehicle();

            expect(vehicle.isAvailable).toEqual(true);
        });


        it("Should throw an error if the vehicle is already available.", () => {

            const vehicle = Vehicle.createVehicle(newVehicle);

            vehicle.rent();

            vehicle.returnVehicle();

            expect(() => vehicle.returnVehicle()).toThrow("This vehicle is now available.");

            expect(vehicle.isAvailable).toEqual(true);
        });

    });

    describe("Test is Rental Enabled", () => {

        it("Should disable and enable rental.", () => {

            const vehicle = Vehicle.createVehicle(newVehicle);

            vehicle.disableRental();
            expect(vehicle.isRentalEnabled).toEqual(false);

            vehicle.disableRental();
            expect(vehicle.isRentalEnabled).toEqual(false);

            vehicle.enableRental();
            expect(vehicle.isRentalEnabled).toEqual(true);

            vehicle.enableRental();
            expect(vehicle.isRentalEnabled).toEqual(true);

        });

    });

    describe("restore", () => {

        const input = {
            id: "vehicle-123",
            ownerId: "user-123",
            type: vehicleType.CAR,
            model: "Renegade",
            brand: "Jeep",
            year: 2020,
            dailyRate: 180,
            imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
            isAvailable: false,
            chosenPurpose: [
                rentalPurpose.APP_RIDES,
                rentalPurpose.DELIVERIES
            ],
            isRentalEnabled: false,
            addressId: "address-123"
        };

        it("should restore a vehicle with all persisted data", () => {

            const vehicle = Vehicle.restore(input);

            expect(vehicle.id.value).toBe(input.id);
            expect(vehicle.ownerId.value).toBe(input.ownerId);

            expect(vehicle.type).toBe(input.type);
            expect(vehicle.model).toBe(input.model);
            expect(vehicle.brand).toBe(input.brand);
            expect(vehicle.year).toBe(input.year);
            expect(vehicle.dailyRate).toBe(input.dailyRate);

            expect(vehicle.imageUrl.value).toEqual(input.imageUrl);
            expect(vehicle.chosenPurpose.value).toEqual(input.chosenPurpose);

            expect(vehicle.isAvailable).toBe(false);
            expect(vehicle.isRentalEnabled).toBe(false);

            expect(vehicle.addressId?.value).toBe(input.addressId);
        });

        it("should restore a vehicle without an associated address", () => {

            const vehicle = Vehicle.restore({
                ...input,
                addressId: null
            });

            expect(vehicle.addressId).toBeNull();
        });

    });

});