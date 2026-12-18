import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { IImageService } from "../../../../core/services/image-service.interface.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { CreateVehicleUseCase } from "./create-vehicle.use-case.js";

describe("Test Create Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;
    type ImageServiceMock = Mocked<IImageService>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let createVehicleUseCase: CreateVehicleUseCase;
    let imageServiceMock: ImageServiceMock;


    const newVehicle = {
        type: "CAR" as vehicleType,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 200,
        imageUrl: [
            {
                buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
                mimetype: "image/png"
            },
            {
                buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
                mimetype: "image/png"
            }
        ],
        chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES],
        addressId: null
    };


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
            updatePurpose: vi.fn()
        };

        imageServiceMock = {
            save: vi.fn(),
            remove: vi.fn()
        };


        createVehicleUseCase = new CreateVehicleUseCase(vehicleRepositoryMock, tokenServiceMock, imageServiceMock);
    });

    it("Should Create vehicle.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });
        vi.mocked(imageServiceMock.save).mockResolvedValue([{ url: "image1.png", publicId: "id1" }, { url: "image2.png", publicId: "id2" }]);

        await createVehicleUseCase.execute("valid-token", newVehicle);

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).toHaveBeenCalledWith(newVehicle.imageUrl);
        expect(imageServiceMock.save).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.create).toHaveBeenCalledTimes(1);

        const vehicleCreated = vi.mocked(vehicleRepositoryMock.create).mock.calls[0][0];

        expect(vehicleCreated.ownerId.value).toBe("id-user");
        expect(vehicleCreated.type).toBe(newVehicle.type);
        expect(vehicleCreated.model).toBe(newVehicle.model);
        expect(vehicleCreated.brand).toBe(newVehicle.brand);
        expect(vehicleCreated.year).toBe(newVehicle.year);
        expect(vehicleCreated.dailyRate).toBe(newVehicle.dailyRate);

        expect(vehicleCreated.imageUrl.value).toEqual([
            { url: "image1.png", publicId: "id1" },
            { url: "image2.png", publicId: "id2" }
        ]);


        expect(imageServiceMock.remove).not.toHaveBeenCalled();
    });


    it("Should throw error if token was invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(createVehicleUseCase.execute("valid-token", newVehicle))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).not.toHaveBeenCalled();
        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();
        expect(imageServiceMock.remove).not.toHaveBeenCalled();

    });


    it("Should throw error if uploaded images has a invalid item", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(imageServiceMock.save).mockResolvedValue([{ url: "", publicId: "id1" }, { url: "image2.png", publicId: "id2" }]);

        await expect(createVehicleUseCase.execute("valid-token", newVehicle)).rejects.toThrow("An error occurred, please try again later.");

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).toHaveBeenLastCalledWith(newVehicle.imageUrl);
        expect(imageServiceMock.save).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();


        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1", "id2"]);
    });

    it("Should throw error if uploaded images length is different to input.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(imageServiceMock.save).mockResolvedValue([{ url: "image1.png", publicId: "id1" }]);

        await expect(createVehicleUseCase.execute("valid-token", newVehicle)).rejects.toThrow("An error occurred, please try again later.");

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).toHaveBeenLastCalledWith(newVehicle.imageUrl);
        expect(imageServiceMock.save).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1"]);
    });

    it("Should remove images if created vehicle throw error.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(imageServiceMock.save).mockResolvedValue([{ url: "image1.png", publicId: "id1" }, { url: "image2.png", publicId: "id2" }]);

        vi.mocked(vehicleRepositoryMock.create).mockRejectedValue(
            new Error("Database error")
        );

        await expect(createVehicleUseCase.execute("valid-token", newVehicle)).rejects.toThrow("Database error");

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.save).toHaveBeenLastCalledWith(newVehicle.imageUrl);
        expect(imageServiceMock.save).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.create).toHaveBeenCalledTimes(1);

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1", "id2"]);
    });


});