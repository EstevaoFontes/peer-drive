import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { GetAllUserVehicleUseCase } from "./get-all-user-vehicle.use-case.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";
import { Address } from "../../../../adress/domain/entities/address.entity.js";

describe("Test Get User Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let getAllUserVehicleUseCase: GetAllUserVehicleUseCase;
    let allUserVehicle: { vehicle: Vehicle, address: Address | null }[];

    const recreateVehicle = (id: string) => Vehicle.restore({
        id: id,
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
        addressId: "adress-id"
    });

    const restoreAddress = () => Address.restore({
        id: "address-id",
        zipcode: "78523562",
        neighborhood: "Ganton",
        city: "Los Santos",
        country: "United States",
        street: "Groove Street",
        state: "San Andreas",
        number: 96745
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

        allUserVehicle = [
            {
                vehicle: recreateVehicle("id-1"),
                address: restoreAddress()
            },
            {
                vehicle: recreateVehicle("id-2"),
                address: null
            }
        ];

        getAllUserVehicleUseCase = new GetAllUserVehicleUseCase(vehicleRepositoryMock, tokenServiceMock);
    });

    it("Should Get Vehicle Data.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getAllUserVehicle).mockResolvedValue({ vehicles: allUserVehicle });

        const result = await getAllUserVehicleUseCase.execute("token-123");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledWith("id-user");
        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledTimes(1);

        expect(result).toEqual({
            vehicles: [
                {
                    vehicle: {
                        id: "id-1",
                        type: vehicleType.CAR,
                        model: "Renegade",
                        brand: "Jeep",
                        year: 2020,
                        dailyRate: 180,
                        imageUrl: [{ url: "url1.jpg", publicId: "id2" }, { url: "url2.png", publicId: "id1" }],
                        chosenPurpose: [
                            rentalPurpose.APP_RIDES,
                            rentalPurpose.DELIVERIES
                        ],
                        isRentalEnabled: true
                    },
                    address: {
                        city: "Los Santos",
                        neighborhood: "Ganton",
                        state: "San Andreas",
                    }
                },
                {
                    vehicle: {
                        id: "id-2",
                        type: vehicleType.CAR,
                        model: "Renegade",
                        brand: "Jeep",
                        year: 2020,
                        dailyRate: 180,
                        imageUrl: [{ url: "url1.jpg", publicId: "id2" }, { url: "url2.png", publicId: "id1" }],
                        chosenPurpose: [
                            rentalPurpose.APP_RIDES,
                            rentalPurpose.DELIVERIES
                        ],
                        isRentalEnabled: true
                    },
                    address: null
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

        vi.mocked(vehicleRepositoryMock.getAllUserVehicle).mockResolvedValue({ vehicles: [] });

        await expect(getAllUserVehicleUseCase.execute("token-123"))
            .rejects
            .toThrow("Vehicles not found.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-123");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledWith("id-user");
        expect(vehicleRepositoryMock.getAllUserVehicle).toHaveBeenCalledTimes(1);

    });




});