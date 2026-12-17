import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../../core/services/token-service.interface.js";
import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN } from "../../../domain/repositories/vehicle.repository.js";
import { Inject, Injectable, UnauthorizedException, NotFoundException, ForbiddenException } from "@nestjs/common";
import { vehicleOutPutDTO } from "../../DTOS/getVehicleOutput.dto.js";


@Injectable()
export class GetUserVehicleUseCase {

    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository,

        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService
    ) { }


    async execute(token: string, idVehicle: string): Promise<vehicleOutPutDTO> {

        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Token expired or bad formatted.");
        }

        const vehicle = await this.vehicleRepository.getUserVehicle(idVehicle);

        if (!vehicle) {
            throw new NotFoundException("Vehicle Not Found.");
        }

        if (payload.userID !== vehicle.ownerId.value) {
            throw new ForbiddenException("You do not have permission to access this vehicle.");
        }

        return {
            id: vehicle.id.value,
            type: vehicle.type,
            model: vehicle.model,
            brand: vehicle.brand,
            year: vehicle.year,
            dailyRate: vehicle.dailyRate,
            imageUrl: vehicle.imageUrl.value,
            chosenPurpose: vehicle.chosenPurpose.value,
            isRentalEnabled: vehicle.isRentalEnabled,
            addressId: vehicle.addressId ? vehicle.addressId.value : null
        };


    }

}