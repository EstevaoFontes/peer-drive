import { Vehicle } from "../entities/vehicle.entity.js";
import { Address } from "../../../adress/domain/entities/address.entity.js";
import { type ITransactionContext } from "../../../core/services/sequelize-transaction-manager.service.interface.js";

export interface IUpdateVehicle {
    model: string,
    brand: string,
    year: number,
    dailyRate: number,
}

export interface AllVehicleOutPut {
    vehicles: {
        vehicle: Vehicle;
        address: Address | null;
    }[];
    total: number;
}

export interface PaginationDTO {
    offset: number
    limit: number
}

export interface GetVehicleOutPut {
    vehicle: Vehicle
    address: Address | null
}


export interface GetAllUserVehicle {
    vehicles: {
        vehicle: Vehicle
        address: Address | null
    }[]
}

export interface IVehicleRepository {
    // repository to user edit your own vehicles
    create(vehicle: Vehicle, transaction?: ITransactionContext): Promise<void>
    getUserVehicle(idVehicle: string,): Promise<Vehicle | null>
    getAllUserVehicle(idUser: string): Promise<GetAllUserVehicle>
    updateData(idVehicle: string, input: Partial<IUpdateVehicle>): Promise<void>
    delete(idVehicle: string,): Promise<void>

    updateImages(vehicle: Vehicle): Promise<void>
    updatePurpose(vehicle: Vehicle): Promise<void>

    rentalEnabled(idVehicle: string, isRentalEnabled: boolean): Promise<void>

    // repository public to consult vehicles
    getVehicle(id: string): Promise<GetVehicleOutPut | null>
    getAllVehicle(pagination: PaginationDTO): Promise<AllVehicleOutPut>
    getAllVehicleByAdress(city: string, pagination: PaginationDTO): Promise<AllVehicleOutPut>
}

export const VEHICLE_REPOSITORY_TOKEN = Symbol("IVehicleRepository"); 