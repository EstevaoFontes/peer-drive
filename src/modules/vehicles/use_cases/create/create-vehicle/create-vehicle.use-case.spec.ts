import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { CreateVehicleUseCase } from "./create-vehicle.use-case.js";

describe("Test Create Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let createVehicleUseCase: CreateVehicleUseCase;


    const newVehicle = {
        type: "CAR" as vehicleType,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 200,
        imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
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


        createVehicleUseCase = new CreateVehicleUseCase(vehicleRepositoryMock, tokenServiceMock);
    });

    it("Should Create vehicle.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        await createVehicleUseCase.execute("valid-token", newVehicle);

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.create).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.create).toHaveBeenCalledWith(
            expect.objectContaining({
                ownerId: expect.objectContaining({
                    value: "id-user"
                }),
                type: newVehicle.type,
                model: newVehicle.model,
                brand: newVehicle.brand,
                year: newVehicle.year,
                dailyRate: newVehicle.dailyRate
            })
        );

    });


    it("Should throw error if token was invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(createVehicleUseCase.execute("valid-token", newVehicle))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();

    });

});