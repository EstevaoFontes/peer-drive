import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { GetVehicleUseCase } from "./get-vehicle.use-case.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";
import { Address } from "../../../../adress/domain/entities/address.entity.js";

describe("Test public getter get vehicle", () => {

    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let vehicleRepositoryMock: VehicleRepositoryMock;
    let getVehicleUseCase: GetVehicleUseCase;
    let vehicleWithoutAddress: { vehicle: Vehicle, address: null };
    let vehicleWithAddress: { vehicle: Vehicle, address: Address };


    const restoreVehicle = () => Vehicle.restore({
        id: "vehicle-id",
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

        vehicleWithoutAddress = {
            vehicle: restoreVehicle(),
            address: null
        };

        vehicleWithAddress = {
            vehicle: restoreVehicle(),
            address: restoreAddress()
        };


        getVehicleUseCase = new GetVehicleUseCase(vehicleRepositoryMock);
    });


    it("Should get only vehicle.", async () => {

        vi.mocked(vehicleRepositoryMock.getVehicle).mockResolvedValue(vehicleWithoutAddress);

        const result = await getVehicleUseCase.execute("vehicle-id");

        expect(vehicleRepositoryMock.getVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getVehicle).toHaveBeenCalledTimes(1);
        expect(result.vehicle).not.toHaveProperty("isRentalEnabled");


        expect(result).toEqual({
            vehicle: {
                id: vehicleWithoutAddress.vehicle.id.value,
                type: vehicleWithoutAddress.vehicle.type,
                model: vehicleWithoutAddress.vehicle.model,
                brand: vehicleWithoutAddress.vehicle.brand,
                year: vehicleWithoutAddress.vehicle.year,
                dailyRate: vehicleWithoutAddress.vehicle.dailyRate,
                imageUrl: vehicleWithoutAddress.vehicle.imageUrl.value,
                chosenPurpose: vehicleWithoutAddress.vehicle.chosenPurpose.value,
            },
            address: null
        });
    });


    it("Should get vehicle with addres.", async () => {

        vi.mocked(vehicleRepositoryMock.getVehicle).mockResolvedValue(vehicleWithAddress);

        const result = await getVehicleUseCase.execute("vehicle-id");

        expect(vehicleRepositoryMock.getVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getVehicle).toHaveBeenCalledTimes(1);
        expect(result.vehicle).not.toHaveProperty("isRentalEnabled");


        expect(result).toEqual({
            vehicle: {
                id: vehicleWithAddress.vehicle.id.value,
                type: vehicleWithAddress.vehicle.type,
                model: vehicleWithAddress.vehicle.model,
                brand: vehicleWithAddress.vehicle.brand,
                year: vehicleWithAddress.vehicle.year,
                dailyRate: vehicleWithAddress.vehicle.dailyRate,
                imageUrl: vehicleWithAddress.vehicle.imageUrl.value,
                chosenPurpose: vehicleWithAddress.vehicle.chosenPurpose.value,
            },
            address: {
                city: vehicleWithAddress.address.city,
                neighborhood: vehicleWithAddress.address.neighborhood,
                state: vehicleWithAddress.address.state
            }
        });
    });


    it("Should throw an error if the vehicle is not found.", async () => {

        vi.mocked(vehicleRepositoryMock.getVehicle).mockResolvedValue(null);

        await expect(getVehicleUseCase.execute("vehicle-id"))
            .rejects
            .toThrow("Vehicle not found.");

        expect(vehicleRepositoryMock.getVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getVehicle).toHaveBeenCalledTimes(1);

    });

});