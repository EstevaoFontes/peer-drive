import { Inject, Injectable, UnauthorizedException, NotFoundException } from "@nestjs/common";
import { type IUserRepository, USER_REPOSITORY_TOKEN } from "../../../domain/repositories/user.repository.js";
import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../../core/services/token-service.interface.js";
import { IDeleteDriverLicenseUseCase } from "../../../presentation/interfaces/driver-license/delete-driver-license-use-case.interface.js";


@Injectable()
export class DeleteDriverLicenseUseCase implements IDeleteDriverLicenseUseCase {

    constructor(
        @Inject(USER_REPOSITORY_TOKEN)
        private readonly userRepository: IUserRepository,

        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService,

    ) { }

    async execute(token: string): Promise<void> {

        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Invalid or expired access token.");
        }

        const deleted = await this.userRepository.deleteDriverLicense(payload.userID);

        if (!deleted) {
            throw new NotFoundException("Driver's license not found.");
        }

    }
}