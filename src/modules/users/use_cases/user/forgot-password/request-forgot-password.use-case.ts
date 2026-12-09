import { type ICodeGeneratorService, CODE_GENERATOR_SERVICE_TOKEN } from "../../../../core/services/generate-code-service.interface.js";
import { type IMailService, MAIL_SERVICE_TOKEN } from "../../../../core/services/mail-service.interface.js";
import { type IUserRepository, USER_REPOSITORY_TOKEN } from "../../../domain/repositories/user.repository.js";
import { type IPasswordCacheService, PASSWORD_CACHE_SERVICE_TOKEN } from "../../../../core/services/password-change-cache-service.interface.js";
import { Injectable, Inject } from "@nestjs/common";
import { forgotPasswordTemplate } from "../../../../core/infrastructure/email/forgot-password-template.js";
import { IRequestForgotPasswordUseCase } from "../../../presentation/interfaces/user/request-forgot-password.interface.js";

export interface IForgotPasswordDTO {
    email: string
}

@Injectable()
export class RequestForgotPasswordUseCase implements IRequestForgotPasswordUseCase {
    constructor(

        @Inject(CODE_GENERATOR_SERVICE_TOKEN)
        private readonly codeGenerator: ICodeGeneratorService,

        @Inject(MAIL_SERVICE_TOKEN)
        private readonly mailService: IMailService,

        @Inject(PASSWORD_CACHE_SERVICE_TOKEN)
        private readonly passwordCacheService: IPasswordCacheService,

        @Inject(USER_REPOSITORY_TOKEN)
        private readonly userRepository: IUserRepository

    ) { };

    async execute(input: IForgotPasswordDTO): Promise<void> {

        const user = await this.userRepository.findByEmail(input.email);

        if (!user) {
            return;
        };

        const code = this.codeGenerator.generate();

        await this.passwordCacheService.save(code, input.email);

        await this.mailService.send(
            input.email,
            "Verification code to Recovery Password.",
            "Recovery Password.",
            forgotPasswordTemplate(code)
        );

    };
};
