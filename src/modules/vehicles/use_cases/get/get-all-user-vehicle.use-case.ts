import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN } from "../../domain/repositories/vehicle.repository.js";
import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../core/services/token-service.interface.js";
import { GetAllUserVehicleOutPutDTO } from "../DTOS/get-all-user-vehicle-out-put.dto.js";
import { Inject, Injectable, UnauthorizedException, NotFoundException } from "@nestjs/common";

@Injectable()
export class GetAllUserVehicleUseCase {
    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository,

        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService
    ) { }


    async execute(token: string): Promise<GetAllUserVehicleOutPutDTO> {
        
        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Token expired or invalid.");
        }

        const vehicles = await this.vehicleRepository.getAllUserVehicle(payload.userID);

        if (vehicles.length === 0) {
            throw new NotFoundException("Vehicles not found.");
        }

        const outputData: GetAllUserVehicleOutPutDTO = {
            allVehicles: vehicles.map((vehicle) => ({
                id: vehicle.id.value,
                type: vehicle.type,
                model: vehicle.model,
                brand: vehicle.brand,
                year: vehicle.year,
                dailyRate: vehicle.dailyRate,
                imageUrl: vehicle.imageUrl.value,
                chosenPurpose: vehicle.chosenPurpose.value,
                isRentalEnabled: vehicle.isRentalEnabled
            }))
        };

        return outputData;
    }
}