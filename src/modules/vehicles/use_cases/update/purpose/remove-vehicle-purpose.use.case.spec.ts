import { describe, it, expect, vi, beforeEach, type Mocked } from "vitest";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { IVehicleRepository } from "../../../domain/repositories/vehicle.repository.js";
import { RemovePurposesVehicleUseCase } from "./remove-vehicle-purpose.use-case.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";

describe("Test remove purpose Vehicle Use Case", () => {

    type TokenServiceMock = Mocked<ITokenService>;
    type VehicleRepositoryMock = Mocked<IVehicleRepository>;

    let tokenServiceMock: TokenServiceMock;
    let vehicleRepositoryMock: VehicleRepositoryMock;
    let removePurposesVehicleUseCase: RemovePurposesVehicleUseCase;
    let vehicle: Vehicle;

    const removePurposes = {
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
        chosenPurpose: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS],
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


        removePurposesVehicleUseCase = new RemovePurposesVehicleUseCase(vehicleRepositoryMock, tokenServiceMock);
    });


    it("Should remove purposes.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await removePurposesVehicleUseCase.execute("user-token", removePurposes, "vehicle-id");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).toHaveBeenCalledWith(vehicle);
        expect(vehicleRepositoryMock.updatePurpose).toHaveBeenCalledTimes(1);

        expect(vehicle.chosenPurpose.value).toEqual(
            [
                rentalPurpose.APP_RIDES, rentalPurpose.TRIPS
            ]
        );
    });

    it("Should throw error if token was expired or invalid.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(removePurposesVehicleUseCase.execute("user-token", removePurposes, "vehicle-id"))
            .rejects
            .toThrow("Token expired or invalid.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).not.toHaveBeenCalled();

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual(
            [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS]
        );
    });

    it("Should throw error if vehicle not find.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(null);

        await expect(removePurposesVehicleUseCase.execute("user-token", removePurposes, "vehicle-id"))
            .rejects
            .toThrow("Vehicle not found");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual(
            [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS]
        );
    });

    it("Should throw error if owner id is different to user id in token.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user-different", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removePurposesVehicleUseCase.execute("user-token", removePurposes, "vehicle-id"))
            .rejects
            .toThrow("You do not have permission to access this vehicle.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual(
            [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS]
        );
    });


    it("Should throw an error if purpose not find.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removePurposesVehicleUseCase.execute(
            "user-token",
            { purposes: [...removePurposes.purposes, "TRAVEL" as rentalPurpose] },
            "vehicle-id"
        )).rejects.toThrow("Purpose not found.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual(
            [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS]
        );
    });


    it("Should throw an error if purpose is duplicated.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removePurposesVehicleUseCase.execute(
            "user-token",
            { purposes: [rentalPurpose.TOUR, rentalPurpose.TOUR] },
            "vehicle-id")).rejects.toThrow("Duplicate Purposes are not allowed.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual(
            [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS]
        );
    });


    it("Should throw an error if purpose was empty.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removePurposesVehicleUseCase.execute(
            "user-token",
            { purposes: [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS] },
            "vehicle-id"
        )).rejects.toThrow("At least one Purpose must be maintained.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual(
            [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS]
        );
    });


    it("Should throw an error if input was empty.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({ userID: "id-user", email: "teste@gmail.com" });

        vi.mocked(vehicleRepositoryMock.getUserVehicle).mockResolvedValue(vehicle);

        await expect(removePurposesVehicleUseCase.execute(
            "user-token",
            { purposes: [] },
            "vehicle-id"
        )).rejects.toThrow("No Purpose provided.");


        expect(tokenServiceMock.verify).toHaveBeenCalledWith("user-token");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledWith("vehicle-id");
        expect(vehicleRepositoryMock.getUserVehicle).toHaveBeenCalledTimes(1);

        expect(vehicleRepositoryMock.updatePurpose).not.toHaveBeenCalled();

        expect(vehicle.chosenPurpose.value).toEqual(
            [rentalPurpose.APP_RIDES, rentalPurpose.DELIVERIES, rentalPurpose.TOUR, rentalPurpose.TRIPS]
        );
    });

});