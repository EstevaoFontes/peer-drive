import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN } from "../../../domain/repositories/vehicle.repository.js";
import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { GetVehicleOutPutDTO } from "../../DTOS/getVehicleOutput.dto.js";

@Injectable()
export class GetVehicleUseCase {

    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository
    ) { }

    async execute(idVehicle: string): Promise<
        Omit<GetVehicleOutPutDTO, "vehicle"> & {
            vehicle: Omit<GetVehicleOutPutDTO["vehicle"], "isRentalEnabled" | "addressId">
        }
    > {

        const result = await this.vehicleRepository.getVehicle(idVehicle);

        if (!result) {
            throw new NotFoundException("Vehicle not found.");
        }

        return {
            vehicle: {
                id: result.vehicle.id.value,
                type: result.vehicle.type,
                model: result.vehicle.model,
                brand: result.vehicle.brand,
                year: result.vehicle.year,
                dailyRate: result.vehicle.dailyRate,
                imageUrl: result.vehicle.imageUrl.value,
                chosenPurpose: result.vehicle.chosenPurpose.value,
            },
            address: result.address ? {
                city: result.address.city,
                neighborhood: result.address.neighborhood,
                state: result.address.state
            } : null
        };
    }
}