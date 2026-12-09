import { Module } from "@nestjs/common";
// CONTROLLER
import { DriverLicenseController } from "./presentation/controllers/driver-license/driver-license.controller.js";
// TOKEN SERVICES
import { TOKEN_SERVICE_TOKEN } from "../core/services/token-service.interface.js";
// SERVICE IMPLEMENTATION
import { TokenGeneratorService } from "../core/infrastructure/services/jwt/token-generator.service.js";
// MODULES
import { UserPersistenceModule } from "./infrastructure/UserPersistence.module.js";
import { DatabaseModule } from "../core/infrastructure/database/database.module.js";
import { JwtModule } from "@nestjs/jwt";
// USE CASE TOKEN INTERFACES
import { CREATE_DRIVER_LICENSE_USE_CASE_TOKEN } from "./presentation/interfaces/driver-license/create-driver-license-use-case.interface.js";
import { RENEW_DRIVER_LICENSE_USE_CASE_TOKEN } from "./presentation/interfaces/driver-license/renew-driver-license-use-case.interface.js";
import { UPDATE_DRIVER_LICENSE_CATEGORY_USE_CASE_TOKEN } from "./presentation/interfaces/driver-license/update-driver-license-category-use-case.interface.js";
import { DELETE_DRIVER_LICENSE_USE_CASE_TOKEN } from "./presentation/interfaces/driver-license/delete-driver-license-use-case.interface.js";
import { GET_DRIVER_LICENSE_USE_CASE_TOKEN } from "./presentation/interfaces/driver-license/get-driver-license-use-case.interface.js";
import { USER_REPOSITORY_TOKEN } from "./domain/repositories/user.repository.js";
// USE CASES INTERFACE
import { CreateDriverLicenseUseCase } from "./use_cases/driver-license/create/create-driver-license.use-case.js";
import { RenewDriverLicenseUseCase } from "./use_cases/driver-license/update/renew-driver-license.use-case.js";
import { UpdateDriverLicenseCategoryUseCase } from "./use_cases/driver-license/update/update-driver-license-category.use-case.js";
import { GetDriverLicenseDataUseCase } from "./use_cases/driver-license/get/get-driver-license-data.use-case.js";
import { DeleteDriverLicenseUseCase } from "./use_cases/driver-license/delete/delete-driver-license.use-case.js";
// REPOSITORY
import { UserRepository } from "./infrastructure/repositories/user.repository.js";


@Module({
    imports: [
        DatabaseModule,
        UserPersistenceModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET,
            signOptions: {
                expiresIn: Number(process.env.JWT_EXPIRES_IN)
            }
        })
    ],

    controllers: [DriverLicenseController],

    providers: [
        {
            provide: CREATE_DRIVER_LICENSE_USE_CASE_TOKEN,
            useClass: CreateDriverLicenseUseCase
        },

        {
            provide: RENEW_DRIVER_LICENSE_USE_CASE_TOKEN,
            useClass: RenewDriverLicenseUseCase
        },

        {
            provide: UPDATE_DRIVER_LICENSE_CATEGORY_USE_CASE_TOKEN,
            useClass: UpdateDriverLicenseCategoryUseCase
        },

        {
            provide: GET_DRIVER_LICENSE_USE_CASE_TOKEN,
            useClass: GetDriverLicenseDataUseCase
        },

        {
            provide: DELETE_DRIVER_LICENSE_USE_CASE_TOKEN,
            useClass: DeleteDriverLicenseUseCase
        },

        {
            provide: TOKEN_SERVICE_TOKEN,
            useClass: TokenGeneratorService
        },

        {
            provide: USER_REPOSITORY_TOKEN,
            useClass: UserRepository
        },


    ]

})

export class DriverLicenseModule { };