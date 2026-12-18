import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";

import { ITokenService } from "../../../../core/services/token-service.interface.js";

import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { IAddressRepository } from "../../../../adress/domain/repository/address.repository.js";
import { ITransactionManager } from "../../../../core/services/sequelize-transaction-manager.service.interface.js";
import { ITransactionContext } from "../../../../core/services/sequelize-transaction-manager.service.interface.js";

import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { CreateVehicleWithAddressUseCase } from "./create-vehicle-with-address.use-case.js";


describe("Test Create Vehicle with new Address Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;
    type AddressRepositoryMock = Mocked<IAddressRepository>;
    type TransactionManagerMock = {
        run: ITransactionManager["run"] & ReturnType<typeof vi.fn>;
    };

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let addressRepositoryMock: AddressRepositoryMock;
    let transactionManagerMock: TransactionManagerMock;
    let createVehicleWithAddressUseCase: CreateVehicleWithAddressUseCase;


    const newVehicle = {
        type: "CAR" as vehicleType,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 200,
        imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
        chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES],
    };

    const newAddress = {
        zipcode: "78523562",
        neighborhood: "Ganton",
        city: "Los Santos",
        country: "United States",
        street: "Groove Street",
        state: "San Andreas",
        number: 96745
    };

    beforeEach(() => {

        const runMock = vi.fn();

        runMock.mockImplementation(
            async <T>(
                callback: (transaction: ITransactionContext) => Promise<T>
            ): Promise<T> => {
                return callback({ transaction: {} });
            }
        );

        transactionManagerMock = {
            run: runMock
        };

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

        addressRepositoryMock = {
            create: vi.fn(),
            delete: vi.fn(),
            getAddress: vi.fn(),
            getAllAddress: vi.fn(),
            update: vi.fn()
        };


        createVehicleWithAddressUseCase = new CreateVehicleWithAddressUseCase(vehicleRepositoryMock, addressRepositoryMock, tokenServiceMock, transactionManagerMock);
    });

    it("Should create vehicle with address.", async () => {
        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        await createVehicleWithAddressUseCase.execute("valid-token", {
            vehicle: newVehicle,
            address: newAddress
        });

        expect(tokenServiceMock.verify).toHaveBeenCalledOnce();
        expect(tokenServiceMock.verify).toHaveBeenCalledWith("valid-token");

        expect(transactionManagerMock.run).toHaveBeenCalledOnce();

        expect(addressRepositoryMock.create).toHaveBeenCalledOnce();
        expect(vehicleRepositoryMock.create).toHaveBeenCalledOnce();

        expect(addressRepositoryMock.create).toHaveBeenCalledWith(
            expect.objectContaining(newAddress),
            expect.any(Object)
        );

        const vehicleCreated = vi.mocked(vehicleRepositoryMock.create).mock.calls[0][0];

        const addressCreated = vi.mocked(addressRepositoryMock.create).mock.calls[0][0];

        expect(addressCreated).toMatchObject(newAddress);

        expect(vehicleCreated.addressId).toEqual(addressCreated.id);

        const addressTransaction = vi.mocked(addressRepositoryMock.create).mock.calls[0][1];

        const vehicleTransaction = vi.mocked(vehicleRepositoryMock.create).mock.calls[0][1];

        expect(addressTransaction).toBe(vehicleTransaction);
    });


    it("Should throw error if token was invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(createVehicleWithAddressUseCase.execute("valid-token", {
            vehicle: newVehicle,
            address: newAddress
        })).rejects.toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenLastCalledWith("valid-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(transactionManagerMock.run).not.toHaveBeenCalled();

        expect(addressRepositoryMock.create).not.toHaveBeenCalled();
        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();

    });

});