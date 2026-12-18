import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";

import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { IAddressRepository } from "../../../../adress/domain/repository/address.repository.js";
import {
    ITransactionManager,
    ITransactionContext
} from "../../../../core/services/sequelize-transaction-manager.service.interface.js";
import { IImageService } from "../../../../core/services/image-service.interface.js";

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
    type ImageServiceMock = Mocked<IImageService>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let addressRepositoryMock: AddressRepositoryMock;
    let transactionManagerMock: TransactionManagerMock;
    let createVehicleWithAddressUseCase: CreateVehicleWithAddressUseCase;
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
        chosenPurpose: [
            rentalPurpose.APP_RIDES,
            rentalPurpose.DELIVERIES
        ]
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

    const uploadedImages = [
        { url: "image1.png", publicId: "id1" },
        { url: "image2.png", publicId: "id2" }
    ];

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

        imageServiceMock = {
            save: vi.fn(),
            remove: vi.fn()
        };

        createVehicleWithAddressUseCase = new CreateVehicleWithAddressUseCase(
            vehicleRepositoryMock,
            addressRepositoryMock,
            tokenServiceMock,
            transactionManagerMock,
            imageServiceMock
        );
    });

    it("Should create vehicle with address.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        vi.mocked(imageServiceMock.save).mockResolvedValue(uploadedImages);

        await createVehicleWithAddressUseCase.execute("valid-token", {
            vehicle: newVehicle,
            address: newAddress
        });

        expect(tokenServiceMock.verify).toHaveBeenCalledOnce();
        expect(tokenServiceMock.verify).toHaveBeenCalledWith("valid-token");

        expect(imageServiceMock.save).toHaveBeenCalledOnce();
        expect(imageServiceMock.save).toHaveBeenCalledWith(newVehicle.imageUrl);

        expect(transactionManagerMock.run).toHaveBeenCalledOnce();

        expect(addressRepositoryMock.create).toHaveBeenCalledOnce();
        expect(vehicleRepositoryMock.create).toHaveBeenCalledOnce();

        const vehicleCreated = vi.mocked(vehicleRepositoryMock.create).mock.calls[0][0];
        const addressCreated = vi.mocked(addressRepositoryMock.create).mock.calls[0][0];

        expect(addressCreated).toMatchObject(newAddress);
        expect(vehicleCreated.addressId).toEqual(addressCreated.id);
        expect(vehicleCreated.ownerId.value).toBe("id-user");

        expect(vehicleCreated.imageUrl.value).toEqual(uploadedImages);

        const addressTransaction = vi.mocked(addressRepositoryMock.create).mock.calls[0][1];
        const vehicleTransaction = vi.mocked(vehicleRepositoryMock.create).mock.calls[0][1];

        expect(addressTransaction).toBe(vehicleTransaction);

        expect(imageServiceMock.remove).not.toHaveBeenCalled();
    });

    it("Should throw error if token was invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(
            createVehicleWithAddressUseCase.execute("valid-token", {
                vehicle: newVehicle,
                address: newAddress
            })
        ).rejects.toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenCalledOnce();

        expect(imageServiceMock.save).not.toHaveBeenCalled();
        expect(transactionManagerMock.run).not.toHaveBeenCalled();

        expect(addressRepositoryMock.create).not.toHaveBeenCalled();
        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();
    });

    it("Should throw error if uploaded images contain an invalid item.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        vi.mocked(imageServiceMock.save).mockResolvedValue([
            { url: "", publicId: "id1" },
            { url: "image2.png", publicId: "id2" }
        ]);

        await expect(
            createVehicleWithAddressUseCase.execute("valid-token", {
                vehicle: newVehicle,
                address: newAddress
            })
        ).rejects.toThrow("An error occurred, please try again later.");

        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();
        expect(addressRepositoryMock.create).not.toHaveBeenCalled();

        expect(transactionManagerMock.run).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1", "id2"]);
    });

    it("Should throw error if uploaded images length is different from input.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        vi.mocked(imageServiceMock.save).mockResolvedValue([
            { url: "image1.png", publicId: "id1" }
        ]);

        await expect(
            createVehicleWithAddressUseCase.execute("valid-token", {
                vehicle: newVehicle,
                address: newAddress
            })
        ).rejects.toThrow("An error occurred, please try again later.");

        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();
        expect(addressRepositoryMock.create).not.toHaveBeenCalled();

        expect(transactionManagerMock.run).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1"]);
    });

    it("Should remove images if created address throws error.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        vi.mocked(imageServiceMock.save).mockResolvedValue(uploadedImages);

        vi.mocked(addressRepositoryMock.create).mockRejectedValue(
            new Error("Address database error")
        );

        await expect(
            createVehicleWithAddressUseCase.execute("valid-token", {
                vehicle: newVehicle,
                address: newAddress
            })
        ).rejects.toThrow("Address database error");

        expect(addressRepositoryMock.create).toHaveBeenCalledOnce();
        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1", "id2"]);
    });

    it("Should remove images if created vehicle throws error.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        vi.mocked(imageServiceMock.save).mockResolvedValue(uploadedImages);

        vi.mocked(vehicleRepositoryMock.create).mockRejectedValue(
            new Error("Database error")
        );

        await expect(
            createVehicleWithAddressUseCase.execute("valid-token", {
                vehicle: newVehicle,
                address: newAddress
            })
        ).rejects.toThrow("Database error");

        expect(addressRepositoryMock.create).toHaveBeenCalledOnce();
        expect(vehicleRepositoryMock.create).toHaveBeenCalledOnce();

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1", "id2"]);
    });

    it("Should remove images if transaction fails.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        vi.mocked(imageServiceMock.save).mockResolvedValue(uploadedImages);

        vi.mocked(transactionManagerMock.run).mockRejectedValue(
            new Error("Transaction error")
        );

        await expect(
            createVehicleWithAddressUseCase.execute("valid-token", {
                vehicle: newVehicle,
                address: newAddress
            })
        ).rejects.toThrow("Transaction error");

        expect(transactionManagerMock.run).toHaveBeenCalledOnce();

        expect(addressRepositoryMock.create).not.toHaveBeenCalled();
        expect(vehicleRepositoryMock.create).not.toHaveBeenCalled();

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
        expect(imageServiceMock.remove).toHaveBeenCalledWith(["id1", "id2"]);
    });

    it("Should propagate original error if image removal fails.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "id-user",
            email: "teste@gmail.com"
        });

        vi.mocked(imageServiceMock.save).mockResolvedValue(uploadedImages);

        vi.mocked(vehicleRepositoryMock.create).mockRejectedValue(
            new Error("Database error")
        );

        vi.mocked(imageServiceMock.remove).mockRejectedValue(
            new Error("Image removal error")
        );

        await expect(
            createVehicleWithAddressUseCase.execute("valid-token", {
                vehicle: newVehicle,
                address: newAddress
            })
        ).rejects.toThrow("Database error");

        expect(imageServiceMock.remove).toHaveBeenCalledOnce();
    });

});
