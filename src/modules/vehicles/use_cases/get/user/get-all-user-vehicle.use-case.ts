import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN } from "../../../domain/repositories/vehicle.repository.js";
import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../../core/services/token-service.interface.js";
import { GetAllVehicleOutputDTO } from "../../DTOS/getAllVehicle.dto.js";
import { Inject, Injectable, UnauthorizedException, NotFoundException } from "@nestjs/common";

@Injectable()
export class GetAllUserVehicleUseCase {
    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository,

        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService
    ) { }


    async execute(token: string): Promise<GetAllVehicleOutputDTO> {

        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Token expired or invalid.");
        }

        const result = await this.vehicleRepository.getAllUserVehicle(payload.userID);

        if (result.vehicles.length === 0) {
            throw new NotFoundException("Vehicles not found.");
        }

        const outputData = result.vehicles.map((data) => ({
            vehicle: {
                id: data.vehicle.id.value,
                type: data.vehicle.type,
                model: data.vehicle.model,
                brand: data.vehicle.brand,
                year: data.vehicle.year,
                dailyRate: data.vehicle.dailyRate,
                imageUrl: data.vehicle.imageUrl.value,
                chosenPurpose: data.vehicle.chosenPurpose.value,
                isRentalEnabled: data.vehicle.isRentalEnabled
            },
            address: data.address ? {
                city: data.address.city,
                neighborhood: data.address.neighborhood,
                state: data.address.state
            } : null
        }));

        return { vehicles: outputData };
    }
}