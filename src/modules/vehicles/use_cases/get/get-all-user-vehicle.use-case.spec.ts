import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../domain/repositories/vehicle.repository.js";
import { GetAllUserVehicleUseCase } from "./get-all-user-vehicle.use-case.js";
import { Vehicle } from "../../domain/entities/vehicle.entity.js";
import { vehicleType } from "../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../domain/enums/rental-purpose.enum.js";

describe("Test Get User Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let getAllUserVehicleUseCase: GetAllUserVehicleUseCase;
    let allUserVehicle: Vehicle[];
    let vehicle1: Vehicle;
    let vehicle2: Vehicle;

    const recreateVehicle = (id: string) => Vehicle.restore({
        id: id,
        ownerId: "id-user",
        type: vehicleType.CAR,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 180,
        imageUrl: ["url1.jpg", "url2.png"],
        isAvailable: true,
        chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES],
        isRentalEnabled: true
    });

    beforeEach(() => {

        allUserVehicle = [];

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

        vehicle1 = recreateVehicle("id-1");
        allUserVehicle.push(vehicle1);
        vehicle2 = recreateVehicle("id-2");
        allUserVehicle.push(vehicle2);


        getAllUserVehicleUseCase = new GetAllUserVehicleUseCase(vehicleRepositoryMock, tokenServiceMock);
    });

    it("Should Get Vehicle Data.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getAllUserVehicle).mockResolvedValue(allUserVehicle);

        const result = await getAllUserVehicleUseCase.execute("token-123");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledWith("id-user");
        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledTimes(1);

        expect(result).toEqual({
            allVehicles: [
                {
                    id: "id-1",
                    type: vehicleType.CAR,
                    model: "Renegade",
                    brand: "Jeep",
                    year: 2020,
                    dailyRate: 180,
                    imageUrl: ["url1.jpg", "url2.png"],
                    chosenPurpose: [
                        rentalPurpose.APP_RIDES,
                        rentalPurpose.DELIVERIES
                    ],
                    isRentalEnabled: true
                },
                {
                    id: "id-2",
                    type: vehicleType.CAR,
                    model: "Renegade",
                    brand: "Jeep",
                    year: 2020,
                    dailyRate: 180,
                    imageUrl: ["url1.jpg", "url2.png"],
                    chosenPurpose: [
                        rentalPurpose.APP_RIDES,
                        rentalPurpose.DELIVERIES
                    ],
                    isRentalEnabled: true
                }
            ]
        });
    });



    it("Should throw error if token expired or invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(getAllUserVehicleUseCase.execute("token-123"))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getAllUserVehicle).not.toHaveBeenCalled();

    });


    it("Should throw error if not found any vehicle.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getAllUserVehicle).mockResolvedValue([]);

        await expect(getAllUserVehicleUseCase.execute("token-123"))
            .rejects
            .toThrow("Vehicles not found.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledWith("id-user");
        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledTimes(1);

    });




});