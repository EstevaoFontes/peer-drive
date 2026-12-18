import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { GetAllVehicleByAddressUseCase } from "./get-all-vehicle-by-address.use-case.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";
import { Address } from "../../../../adress/domain/entities/address.entity.js";

describe("Test public getter to all vehicles", () => {

    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let vehicleRepositoryMock: VehicleRepositoryMock;
    let getAllVehicleByAddressUseCase: GetAllVehicleByAddressUseCase;
    let vehicleList: { vehicle: Vehicle; address: Address }[];

    const restoreVehicle = (id: string) => Vehicle.restore({
        id: id,
        ownerId: "id-user",
        type: vehicleType.CAR,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 180,
        imageUrl: [{ url: "url1.jpg", publicId: "id2" }, { url: "url2.png", publicId: "id1" }],
        isAvailable: true,
        chosenPurpose: [rentalPurpose.APP_RIDES],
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

        vehicleList = [];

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

        vehicleList = [
            {
                vehicle: restoreVehicle("teste-01"),
                address: restoreAddress()
            },

            {
                vehicle: restoreVehicle("teste-02"),
                address: restoreAddress()
            }
        ];

        getAllVehicleByAddressUseCase = new GetAllVehicleByAddressUseCase(vehicleRepositoryMock);
    });


    it("Should get all vehicle by address.", async () => {

        vi.mocked(vehicleRepositoryMock.getAllVehicleByAdress).mockResolvedValue({ vehicles: vehicleList, total: 3 });

        const result = await getAllVehicleByAddressUseCase.execute({ limit: 2, offset: 0 }, "Los Santos");

        expect(vehicleRepositoryMock.getAllVehicleByAdress).toHaveBeenCalledWith("Los Santos", { limit: 2, offset: 0 });
        expect(vehicleRepositoryMock.getAllVehicleByAdress).toHaveBeenCalledTimes(1);


        expect(result).toEqual({
            vehicles: [
                {
                    vehicle: {
                        id: "teste-01",
                        type: vehicleType.CAR,
                        model: "Renegade",
                        brand: "Jeep",
                        year: 2020,
                        dailyRate: 180,
                        imageUrl: [{ url: "url1.jpg", publicId: "id2" }, { url: "url2.png", publicId: "id1" }],
                        chosenPurpose: [rentalPurpose.APP_RIDES]
                    },
                    address: {
                        city: "Los Santos",
                        neighborhood: "Ganton",
                        state: "San Andreas"
                    }
                },

                {
                    vehicle: {
                        id: "teste-02",
                        type: vehicleType.CAR,
                        model: "Renegade",
                        brand: "Jeep",
                        year: 2020,
                        dailyRate: 180,
                        imageUrl: [{ url: "url1.jpg", publicId: "id2" }, { url: "url2.png", publicId: "id1" }],
                        chosenPurpose: [rentalPurpose.APP_RIDES]
                    },
                    address: {
                        city: "Los Santos",
                        neighborhood: "Ganton",
                        state: "San Andreas"
                    }
                }
            ],
            hasMore: true
        });
    });


    it("Should return hasMore false if it has reached the limit ", async () => {

        vi.mocked(vehicleRepositoryMock.getAllVehicleByAdress).mockResolvedValue({ vehicles: vehicleList, total: 2 });

        const result = await getAllVehicleByAddressUseCase.execute({ limit: 2, offset: 0 }, "Los Santos");

        expect(vehicleRepositoryMock.getAllVehicleByAdress).toHaveBeenCalledWith("Los Santos", { limit: 2, offset: 0 });
        expect(vehicleRepositoryMock.getAllVehicleByAdress).toHaveBeenCalledTimes(1);


        expect(result.hasMore).toEqual(false);

    });

    it("Should return hasMore true when there are more vehicles on the next page", async () => {

        vi.mocked(vehicleRepositoryMock.getAllVehicleByAdress).mockResolvedValue({ vehicles: vehicleList, total: 25 });

        const result = await getAllVehicleByAddressUseCase.execute({ limit: 10, offset: 10 }, "Los Santos");

        expect(vehicleRepositoryMock.getAllVehicleByAdress).toHaveBeenCalledWith("Los Santos", { limit: 10, offset: 10 });
        expect(vehicleRepositoryMock.getAllVehicleByAdress).toHaveBeenCalledTimes(1);


        expect(result.hasMore).toEqual(true);

    });


    it("Should return an empty list and hasMore false when no vehicles exist", async () => {
        vi.mocked(vehicleRepositoryMock.getAllVehicleByAdress).mockResolvedValue({
            vehicles: [],
            total: 0
        });

        const result = await getAllVehicleByAddressUseCase.execute({
            limit: 10,
            offset: 0
        }, "Los Santos");

        expect(result).toEqual({
            vehicles: [],
            hasMore: false
        });
    });

});