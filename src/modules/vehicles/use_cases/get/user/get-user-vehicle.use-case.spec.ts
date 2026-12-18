import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { GetUserVehicleUseCase } from "./get-user-vehicle.use-case.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";

describe("Test Get User Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let getUserVehicleUseCase: GetUserVehicleUseCase;
    let vehicle: Vehicle;

    const recreateVehicle = () => Vehicle.restore({
        id: "id-vehicle",
        ownerId: "id-user",
        type: vehicleType.CAR,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 180,
        imageUrl: [{ url: "url1.jpg", publicId: "id2" }, { url: "url2.png", publicId: "id1" }],
        isAvailable: true,
        chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES],
        isRentalEnabled: true,
        addressId: null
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

        vehicle = recreateVehicle();

        getUserVehicleUseCase = new GetUserVehicleUseCase(vehicleRepositoryMock, tokenServiceMock);
    });

    it("Should Get Vehicle Data.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        const result = await getUserVehicleUseCase.execute("token-123", "id-vehicle");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("id-vehicle");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(result).toEqual({
            id: "id-vehicle",
            type: vehicleType.CAR,
            model: "Renegade",
            brand: "Jeep",
            year: 2020,
            dailyRate: 180,
            imageUrl: [{ url: "url1.jpg", publicId: "id2" }, { url: "url2.png", publicId: "id1" }],
            chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES],
            isRentalEnabled: true,
            addressId: null
        });


    });

    it("Should throw error if token was invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(getUserVehicleUseCase.execute("token-123", "id-vehicle"))
            .rejects
            .toThrow("Token expired or bad formatted.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).not.toHaveBeenCalled();
    });


    it("Should throw error if not found vehicle.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(null);

        await expect(getUserVehicleUseCase.execute("token-123", "id-vehicle"))
            .rejects
            .toThrow("Vehicle Not Found.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("id-vehicle");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);


    });

    it("Should thorw error if user id not match.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "different-id", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(getUserVehicleUseCase.execute("token-123", "id-vehicle"))
            .rejects
            .toThrow("You do not have permission to access this vehicle.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("id-vehicle");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

    });
});