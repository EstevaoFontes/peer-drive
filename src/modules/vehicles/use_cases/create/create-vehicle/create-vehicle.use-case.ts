import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN } from "../../../domain/repositories/vehicle.repository.js";
import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../../core/services/token-service.interface.js";
import { type IImageService, IMAGE_SERVICE_TOKEN } from "../../../../core/services/image-service.interface.js";
import { Inject, Injectable, UnauthorizedException, InternalServerErrorException } from "@nestjs/common";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";
import { UserId } from "../../../../users/domain/value-objects/id-create.value-objects.js";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { AddressId } from "../../../../adress/domain/value-object/address-id.value.object.js";


export interface CreateVehicleDTO {
    type: vehicleType
    model: string
    brand: string
    year: number
    dailyRate: number
    imageUrl: { buffer: Buffer, mimetype: string }[]
    chosenPurpose: rentalPurpose[]
    addressId: string | null
}


@Injectable()
export class CreateVehicleUseCase {

    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository,

        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService,

        @Inject(IMAGE_SERVICE_TOKEN)
        private readonly imageService: IImageService
    ) { }


    async execute(token: string, input: CreateVehicleDTO): Promise<void> {

        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Token expired or invalid.");
        }

        const uploadImages = await this.imageService.save(input.imageUrl);


        try {

            for (const image of uploadImages) {
                if (!image.url || !image.publicId) {
                    throw new InternalServerErrorException("An error occurred, please try again later.");
                }
            }

            if (input.imageUrl.length !== uploadImages.length) {
                throw new InternalServerErrorException("An error occurred, please try again later.");
            }


            const newVehicle = Vehicle.createVehicle({
                ownerId: new UserId(payload.userID),
                type: input.type,
                model: input.model,
                brand: input.brand,
                year: input.year,
                dailyRate: input.dailyRate,
                imageUrl: uploadImages,
                chosenPurpose: input.chosenPurpose,
                addressId: input.addressId ? new AddressId(input.addressId) : null
            });

            await this.vehicleRepository.create(newVehicle);

        } catch (error) {

            await this.imageService.remove(uploadImages.map((images) => images.publicId));

            throw error;
        }
    }
}