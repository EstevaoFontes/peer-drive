import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN } from "../../../domain/repositories/vehicle.repository.js";
import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../../core/services/token-service.interface.js";
import { ForbiddenException, Inject, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { type VehicleImage } from "../../../domain/value-objects/images.values.object.js";

export interface IAddImagesDTO {
    images: VehicleImage[]
}

@Injectable()
export class AddImagesVehicleUseCase {
    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository,

        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService
    ) { }


    async execute(token: string, input: IAddImagesDTO, idVehicle: string): Promise<void> {

        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Token expired or invalid.");
        }

        const vehicle = await this.vehicleRepository.getUserVehicle(idVehicle);

        if (!vehicle) {
            throw new NotFoundException("Vehicle not found");
        }

        if (payload.userID !== vehicle.ownerId.value) {
            throw new ForbiddenException("You do not have permission to access this vehicle.");
        }

        vehicle.imageUrl.addImages(input.images);

        await this.vehicleRepository.updateImages(vehicle);
    }
}
