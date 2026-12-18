import { type IVehicleRepository, VEHICLE_REPOSITORY_TOKEN } from "../../../domain/repositories/vehicle.repository.js";
import { type IAddressRepository, ADDRESS_REPOSITORY_TOKEN } from "../../../../adress/domain/repository/address.repository.js";
import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../../core/services/token-service.interface.js";
import { type ITransactionManager, TRANSACTION_MANAGER_TOKEN } from "../../../../core/services/sequelize-transaction-manager.service.interface.js";
import { Address } from "../../../../adress/domain/entities/address.entity.js";
import { Vehicle } from "../../../domain/entities/vehicle.entity.js";
import { UserId } from "../../../../users/domain/value-objects/id-create.value-objects.js";
import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { vehicleType } from "../../../domain/enums/vehicle-types.enum.js";
import { rentalPurpose } from "../../../domain/enums/rental-purpose.enum.js";
import { VehicleImage } from "../../../domain/value-objects/images.values.object.js";

export interface CreateVehicleWithAddressDTO {
    vehicle: {
        type: vehicleType
        model: string
        brand: string
        year: number
        dailyRate: number
        imageUrl: VehicleImage[]
        chosenPurpose: rentalPurpose[]
    }
    address: {
        zipcode: string
        neighborhood: string
        city: string
        country: string
        street: string
        state: string
        number: number | null
    }
}


@Injectable()
export class CreateVehicleWithAddressUseCase {
    constructor(
        @Inject(VEHICLE_REPOSITORY_TOKEN)
        private readonly vehicleRepository: IVehicleRepository,

        @Inject(ADDRESS_REPOSITORY_TOKEN)
        private readonly addressRepository: IAddressRepository,

        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService,

        @Inject(TRANSACTION_MANAGER_TOKEN)
        private readonly transactionManager: ITransactionManager
    ) { }

    async execute(token: string, input: CreateVehicleWithAddressDTO): Promise<void> {

        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Token expired or invalid.");
        }

        const newAddress = Address.create(input.address);

        const newVehicle = Vehicle.createVehicle({
            ...input.vehicle,
            ownerId: new UserId(payload.userID),
            addressId: newAddress.id
        });

        await this.transactionManager.run(async (transaction) => {

            await this.addressRepository.create(newAddress, transaction);
            await this.vehicleRepository.create(newVehicle, transaction);

        });
    }
}