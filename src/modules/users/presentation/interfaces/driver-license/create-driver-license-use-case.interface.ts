import { CreateDriverLicenseDTO } from "../../../use_cases/driver-license/create/create-driver-license.use-case.js";

export interface ICreateDriverLicenseUsecase {
    execute(token: string, input: CreateDriverLicenseDTO): Promise<void>
}

export const CREATE_DRIVER_LICENSE_USE_CASE_TOKEN = Symbol("ICreateDriverLicenseUsecase");