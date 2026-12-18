import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { IImageService } from "../../../../core/services/image-service.interface.js";
import { RemoveImagesVehicleUseCase } from "./remove-images-vehicle.use-case.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";

describe("Test remove images Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;
    type IImageServiceMock = Mocked<IImageService>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let imageServiceMock: IImageServiceMock;
    let removeImagesVehicleUseCase: RemoveImagesVehicleUseCase;
    let vehicle: Vehicle;

    const removeImages = {
        publicIds: ["id1", "id3"]
    };

    const restoreVehicle = () => Vehicle.restore({
        id: "vehicle-id",
        ownerId: "id-user",
        type: vehicleType.CAR,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 180,
        imageUrl: [
            { url: "url1.jpg", publicId: "id1" },
            { url: "url2.png", publicId: "id2" },
            { url: "url3.png", publicId: "id3" },
            { url: "url4.png", publicId: "id4" }
        ],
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


        removeImagesVehicleUseCase = new RemoveImagesVehicleUseCase(vehicleRepositoryMock, tokenServiceMock, imageServiceMock);
    });


    it("Should remove images.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await removeImagesVehicleUseCase.execute("user-token", removeImages, "vehicle-id");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateImages).toHaveBeenCalledWith(vehicle);
        expect(vehicleRepositoryMock.updateImages).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.remove).toHaveBeenCalledWith(removeImages.publicIds);
        expect(imageServiceMock.remove).toHaveBeenCalledTimes(1);

        expect(vehicle.imageUrl.value).toEqual([{ url: "url2.png", publicId: "id2" }, { url: "url4.png", publicId: "id4" }]);
    });

    it("Should throw error if token was expired or invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(removeImagesVehicleUseCase.execute("user-token", removeImages, "vehicle-id"))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).not.toHaveBeenCalled();

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual([
            { url: "url1.jpg", publicId: "id1" },
            { url: "url2.png", publicId: "id2" },
            { url: "url3.png", publicId: "id3" },
            { url: "url4.png", publicId: "id4" }
        ]);
    });

    it("Should throw error if vehicle not find.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(null);

        await expect(removeImagesVehicleUseCase.execute("user-token", removeImages, "vehicle-id"))
            .rejects
            .toThrow("Vehicle not found");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual([
            { url: "url1.jpg", publicId: "id1" },
            { url: "url2.png", publicId: "id2" },
            { url: "url3.png", publicId: "id3" },
            { url: "url4.png", publicId: "id4" }
        ],);
    });

    it("Should throw error if owner id is different to user id in token.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user-different", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removeImagesVehicleUseCase.execute("user-token", removeImages, "vehicle-id"))
            .rejects
            .toThrow("You do not have permission to access this vehicle.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual([
            { url: "url1.jpg", publicId: "id1" },
            { url: "url2.png", publicId: "id2" },
            { url: "url3.png", publicId: "id3" },
            { url: "url4.png", publicId: "id4" }
        ],);
    });


    it("Should throw an error if the image not found.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removeImagesVehicleUseCase.execute("user-token", { publicIds: ["id5"] }, "vehicle-id"))
            .rejects
            .toThrow("Image not found.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual([
            { url: "url1.jpg", publicId: "id1" },
            { url: "url2.png", publicId: "id2" },
            { url: "url3.png", publicId: "id3" },
            { url: "url4.png", publicId: "id4" }
        ],);
    });


    it("Should throw an error if images quantities has less than one.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removeImagesVehicleUseCase.execute("user-token", { publicIds: ["id1", "id2", "id3", "id4"] }, "vehicle-id"))
            .rejects
            .toThrow("At least one image must be maintained.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateImages).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).not.toHaveBeenCalled();

        expect(vehicle.imageUrl.value).toEqual([
            { url: "url1.jpg", publicId: "id1" },
            { url: "url2.png", publicId: "id2" },
            { url: "url3.png", publicId: "id3" },
            { url: "url4.png", publicId: "id4" }
        ],);
    });

});