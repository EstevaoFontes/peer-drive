import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN, type PaginationDTO } from "../../../domain/repositories/vehicle.repository.js";
import { type GetAllVehicleOutputDTO } from "../../DTOS/getAllVehicle.dto.js";
import { Inject, Injectable } from "@nestjs/common";

export interface GetAllVehicleOutPutDTO {
    vehicles: GetAllVehicleOutputDTO["vehicles"]
    hasMore: boolean
}

@Injectable()
export class GetAllVehiclesUseCase {
    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository
    ) { }

    async execute(pagination: PaginationDTO): Promise<GetAllVehicleOutPutDTO> {

        const result = await this.vehicleRepository.getAllVehicle({ offset: pagination.offset, limit: pagination.limit });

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