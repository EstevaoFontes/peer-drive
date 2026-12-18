import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../domain/repositories/vehicle.repository.js";
import { UpdateVehicleDataUseCase } from "./update-vehicle-data.use-case.js";
import { vehicleType } from "../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../domain/entities/vehicle.entity.js";

describe("Test Update data Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let updateVehicleDataUseCase: UpdateVehicleDataUseCase;

    const update = {
        brand: "Volkswagen",
        year: 2022
    };

    const vehicle = Vehicle.restore({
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


        updateVehicleDataUseCase = new UpdateVehicleDataUseCase(vehicleRepositoryMock, tokenServiceMock);
    });


    it("Should Update Vehicle data.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await updateVehicleDataUseCase.execute("user-token", update, "vehicle-id");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateData).toHaveBeenCalledWith("vehicle-id", update);
        expect(vehicleRepositoryMock.updateData).toHaveBeenCalledTimes(1);
    });

    it("Should throw error if token was expired or invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(updateVehicleDataUseCase.execute("user-token", update, "vehicle-id"))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).not.toHaveBeenCalled();
        expect(vehicleRepositoryMock.updateData).not.toHaveBeenCalled();
    });

    it("Should throw error if not found vehicle.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(null);

        await expect(updateVehicleDataUseCase.execute("user-token", update, "vehicle-id"))
            .rejects
            .toThrow("Vehicle not found.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateData).not.toHaveBeenCalled();
    });

    it("Should throw error if owner id is different to user id in token.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user-different", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(updateVehicleDataUseCase.execute("user-token", update, "vehicle-id"))
            .rejects
            .toThrow("You do not have permission to access this vehicle.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updateData).not.toHaveBeenCalled();
    });
});