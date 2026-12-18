import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { IImageService } from "../../../../core/services/image-service.interface.js";
import { AddImagesVehicleUseCase } from "./add-images-vehicle.use-case.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";

describe("Test add images Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;
    type IImageServiceMock = Mocked<IImageService>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let imageServiceMock: IImageServiceMock;
    let addImagesVehicleUseCase: AddImagesVehicleUseCase;
    let vehicle: Vehicle;

    const updateImages = [
        {
            buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
            mimetype: "image.png"
        },
        {
            buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
            mimetype: "image.jpg"
        }
    ];

    const updateImages2 = [
        {
            buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
            mimetype: "image.png"
        },
        {
            buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
            mimetype: "image.jpg"
        }
    ];

    const restoreVehicle = () => Vehicle.restore({
        id: "vehicle-id",
        ownerId: "id-user",
        type: vehicleType.CAR,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 180,
        imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
        isAvailable: true,
        chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES],
        isRentalEnabled: true,
        addressId: "adress-id"
    });


    beforeEach(() => {

        tokenServiceMock = {
            generate: vi.fn(),
            verify: vi.fn()
        };

        vehicleRepositoryMock = {
            create: vi.fn(),
            delete: vi.fn(),
            getAllUserVehicle: vi.fn(),
            getAllVehicle: vi.fn(),
            getAllVehicleByAdress: vi.fn(),
            getUserVehicle: vi.fn(),
            getVehicle: vi.fn(),
            rentalEnabled: vi.fn(),
            updateData: vi.fn(),
            updateImages: vi.fn(),
            updatePurpose: vi.fn(),
        };

        imageServiceMock = {
            save: vi.fn(),
            remove: vi.fn()
        };

        vehicle = restoreVehicle();


        addImagesVehicleUseCase = new AddImagesVehicleUseCase(vehicleRepositoryMock, tokenServiceMock, imageServiceMock);
    });


    it("Should add images.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        vi.mocked(imageServiceMock.save).mockResolvedValue([
            { url: "img3.png", publicId: "image-id3" },
            { url: "img4.jpg", publicId: "image-id4" }
        ]);

        await addImagesVehicleUseCase.execute("user-token", updateImages, "vehicle-id");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).toHaveBeenCalledWith(updateImages);
        expect(imageServiceMock.save).toHaveBeenCalledOnce();

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateImages).toHaveBeenCalledWith(vehicle);
        expect(vehicleRepositoryMock.updateImages).toHaveBeenCalledTimes(1);

        expect(vehicle.imageUrl.value).toEqual(
            [
                { url: "url1.jpg", publicId: "image-id2" },
                { url: "url2.png", publicId: "image-id1" },
                { url: "img3.png", publicId: "image-id3" },
                { url: "img4.jpg", publicId: "image-id4" }
            ]
        );
    });

    it("Should throw error if token was expired or invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(addImagesVehicleUseCase.execute("user-token", updateImages, "vehicle-id"))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).not.toHaveBeenCalled();
        expect(imageServiceMock.save).not.toHaveBeenCalled();

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual(
            [
                {
                    url: "url1.jpg",
                    publicId: "image-id2"

                },
                {
                    url: "url2.png",
                    publicId: "image-id1"
                }
            ]
        );
    });

    it("Should throw error if vehicle not find.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(null);

        await expect(addImagesVehicleUseCase.execute("user-token", updateImages, "vehicle-id"))
            .rejects
            .toThrow("Vehicle not found");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);
        expect(imageServiceMock.save).not.toHaveBeenCalled();
        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual(
            [
                {
                    url: "url1.jpg",
                    publicId: "image-id2"
                },
                {
                    url: "url2.png",
                    publicId: "image-id1"
                }
            ]
        );
    });

    it("Should throw error if owner id is different to user id in token.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user-different", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addImagesVehicleUseCase.execute("user-token", updateImages, "vehicle-id"))
            .rejects
            .toThrow("You do not have permission to access this vehicle.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).not.toHaveBeenCalled();
        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual(
            [
                {
                    url: "url1.jpg",
                    publicId: "image-id2"
                },
                {
                    url: "url2.png",
                    publicId: "image-id1"
                }
            ]
        );
    });


    it("Should throw an error if the image extension is not supported.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(imageServiceMock.save).mockResolvedValue([
            { url: "img3.png", publicId: "image-id3" },
            { url: "img4.xml", publicId: "image-id4" }
        ]);

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addImagesVehicleUseCase.execute("user-token", updateImages, "vehicle-id"))
            .rejects
            .toThrow("Only JPG and PNG images are allowed.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).toHaveBeenCalledOnce();
        expect(imageServiceMock.save).toHaveBeenCalledWith(updateImages);

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual([{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }]);
    });


    it("Should throw an error if images quantities has more than supported.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(imageServiceMock.save).mockResolvedValue([
            { url: "img3.png", publicId: "image-id3" },
            { url: "img4.jpg", publicId: "image-id4" },
            { url: "img5.jpg", publicId: "image-id5" },
            { url: "img6.jpg", publicId: "image-id6" }
        ]);

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addImagesVehicleUseCase.execute("user-token", [...updateImages, ...updateImages2], "vehicle-id"))
            .rejects
            .toThrow("The number of images exceeds the limit; please delete some.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual([{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }]);
    });
});