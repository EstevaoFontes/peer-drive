import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { AddPurposesVehicleUseCase } from "./add-vehicle-purpose.use-case.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";

describe("Test add purpose Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let addPurposesVehicleUseCase: AddPurposesVehicleUseCase;
    let vehicle: Vehicle;

    const updatePurposes = {
        purposes: [rentalPurpose.DELIVERIES, rentalPurpose.TOUR]
    };

    const restoreVehicle = () => Vehicle.restore({
        id: "vehicle-id",
        ownerId: "id-user",
        type: vehicleType.CAR,
        model: "Renegade",
        brand: "Jeep",
        year: 2020,
        dailyRate: 180,
        imageUrl: [{ url: "url1.jpg", publicId: "image-id2" }, { url: "url2.png", publicId: "image-id1" }],
        isAvailable: true,
        chosenPurpose: [rentalPurpose.APP_RIDES],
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

        vehicle = restoreVehicle();


        addPurposesVehicleUseCase = new AddPurposesVehicleUseCase(vehicleRepositoryMock, tokenServiceMock);
    });


    it("Should add purposes.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await addPurposesVehicleUseCase.execute("user-token", updatePurposes, "vehicle-id");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).toHaveBeenCalledWith(vehicle);
        expect(vehicleRepositoryMock.updatePurpose).toHaveBeenCalledTimes(1);

        expect(vehicle.chosenPurpose.value).toEqual(
            [
                rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR
            ]
        );
    });

    it("Should throw error if token was expired or invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(addPurposesVehicleUseCase.execute("user-token", updatePurposes, "vehicle-id"))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).not.toHaveBeenCalled();

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES]);
    });

    it("Should throw error if vehicle not find.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(null);

        await expect(addPurposesVehicleUseCase.execute("user-token", updatePurposes, "vehicle-id"))
            .rejects
            .toThrow("Vehicle not found");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES]);
    });

    it("Should throw error if owner id is different to user id in token.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user-different", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addPurposesVehicleUseCase.execute("user-token", updatePurposes, "vehicle-id"))
            .rejects
            .toThrow("You do not have permission to access this vehicle.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES]);
    });


    it("Should throw an error incompatible purpose.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addPurposesVehicleUseCase.execute("user-token", { purposes: [rentalPurpose.CONSTRUCTION] }, "vehicle-id"))
            .rejects
            .toThrow("This vehicle type does not accept this purpose.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES]);
    });


    it("Should throw an error if purpose is duplicated.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addPurposesVehicleUseCase.execute("user-token", { purposes: [rentalPurpose.TOUR, rentalPurpose.TOUR] }, "vehicle-id"))
            .rejects
            .toThrow("Duplicate purposes are not allowed.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES]);
    });


    it("Should throw an error if purpose is already been added.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addPurposesVehicleUseCase.execute("user-token", { purposes: [rentalPurpose.APP_RIDES, rentalPurpose.TOUR] }, "vehicle-id"))
            .rejects
            .toThrow("This purpose has already been added.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES]);
    });


    it("Should throw an error when invalid purpose.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(addPurposesVehicleUseCase.execute("user-token", { purposes: ["TRAVEL" as rentalPurpose] }, "vehicle-id"))
            .rejects
            .toThrow("Purpose is not accepted.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual([rentalPurpose.APP_RIDES]);
    });

});