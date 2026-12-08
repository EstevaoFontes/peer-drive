import { Vehicle } from "../entities/vehicle.entity.js";
import { rentalPurpose } from "../enums/rental-purpose.enum.js";
import { PaginationDTO } from "../../use_cases/DTOS/pagination.dto.js";
import { GetAllUserVehicleDataOutPutDTO } from "../../use_cases/DTOS/get-all-vehicle.dto.js";
import { GetVehicleOutputDTO } from "../../use_cases/DTOS/get-vehicle-output.dto.js";

interface IUpdateVehicle {
    model: string,
    brand: string,
    year: number,
    dailyRate: number,
}

export interface IVehicleRepository {
    create(vehicle: Vehicle): Promise<void>
    getUserVehicle(idVehicle: string,): Promise<Vehicle | null>
    getAllUserVehicle(idUser: string): Promise<Vehicle[]>
    updateData(idVehicle: string, input: Partial<IUpdateVehicle>): Promise<void>
    updateImages(idVehicle: string, images: string[]): Promise<void>
    updatePurpose(idVehicle: string, purposes: rentalPurpose[]): Promise<void>
    rentalEnabled(idVehicle: string, isRentalEnabled: boolean): Promise<void>
    delete(idVehicle: string,): Promise<void>

    getVehicle(id: string): Promise<GetVehicleOutputDTO | null>
    getAllVehicle(pagination: PaginationDTO): Promise<GetAllUserVehicleDataOutPutDTO[]>
    getAllVehicleByAdress(city: string, pagination: PaginationDTO): Promise<GetAllUserVehicleDataOutPutDTO[]>
}

export const VEHICLE_REPOSITORY_TOKEN = Symbol("IVehicleRepository"); 