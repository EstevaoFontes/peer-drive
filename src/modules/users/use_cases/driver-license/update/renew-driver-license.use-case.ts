import { type ITokenService, TOKEN_SERVICE_TOKEN } from "../../../../core/services/token-service.interface.js";
import { type IUserRepository, USER_REPOSITORY_TOKEN } from "../../../domain/repositories/user.repository.js";
import { Injectable, Inject, UnauthorizedException, NotFoundException } from "@nestjs/common";
import { IRenewDriverLicenseUseCase } from "../../../presentation/interfaces/driver-license/renew-driver-license-use-case.interface.js";

export interface RenewDriverLicenseDTO {
    readonly expirationDate: Date
}


@Injectable()
export class RenewDriverLicenseUseCase implements IRenewDriverLicenseUseCase {
    constructor(
        @Inject(TOKEN_SERVICE_TOKEN)
        private readonly tokenService: ITokenService,

        @Inject(USER_REPOSITORY_TOKEN)
        private readonly userRepository: IUserRepository
    ) { }

    async execute(token: string, input: RenewDriverLicenseDTO): Promise<void> {

        const payload = await this.tokenService.verify(token);

        if (!payload) {
            throw new UnauthorizedException("Ocorreu um erro, tente novamente.");
        }

        const user = await this.userRepository.findByIdWithDriverLicense(payload.userID);

        if (!user) {
            throw new NotFoundException("Usuário não encontrado.");
        }

        user.renewDriverLicense(input.expirationDate);

        await this.userRepository.update(user);
    }
}
