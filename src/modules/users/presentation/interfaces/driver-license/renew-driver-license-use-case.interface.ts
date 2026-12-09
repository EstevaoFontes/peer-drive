import { RenewDriverLicenseDTO } from "../../../use_cases/driver-license/update/renew-driver-license.use-case.js";

export interface IRenewDriverLicenseUseCase {
    execute(token: string, input: RenewDriverLicenseDTO): Promise<void>
}

export const RENEW_DRIVER_LICENSE_USE_CASE_TOKEN = Symbol("IRenewDriverLicenseUseCase");