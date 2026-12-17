import { Inject, Injectable } from "@nestjs/common";
import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN, type PaginationDTO } from "../../../domain/repositories/vehicle.repository.js";
import { type GetAllVehicleOutputDTO } from "../../DTOS/getAllVehicle.dto.js";

export interface IGetAllVehicleByAddressOutPutDTO {
    vehicles: GetAllVehicleOutputDTO["vehicles"]
    hasMore: boolean
}

@Injectable()
export class GetAllVehicleByAddressUseCase {
    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository
    ) { }

    async execute(pagination: PaginationDTO, city: string): Promise<IGetAllVehicleByAddressOutPutDTO> {

        const result = await this.vehicleRepository.getAllVehicleByAdress(city, pagination);

        const hasMore = pagination.offset + result.vehicles.length < result.total;

        const vehicles = result.vehicles.map((data) => ({
            vehicle: {
                id: data.vehicle.id.value,
                brand: data.vehicle.brand,
                chosenPurpose: data.vehicle.chosenPurpose.value,
                dailyRate: data.vehicle.dailyRate,
                imageUrl: data.vehicle.imageUrl.value,
                model: data.vehicle.model,
                type: data.vehicle.type,
                year: data.vehicle.year,
            },
            address: data.address ? {
                city: data.address.city,
                neighborhood: data.address.neighborhood,
                state: data.address.state
            } : null
        }));

        return { vehicles, hasMore };
    }
}