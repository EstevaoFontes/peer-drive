import { GetDriverLicenseOutPutDTO } from "../../../use_cases/driver-license/get/get-driver-license-data.use-case.js";

export interface IGetDriverLicenseUseCase {
    execute(token: string): Promise<GetDriverLicenseOutPutDTO | null>
}

export const GET_DRIVER_LICENSE_USE_CASE_TOKEN = Symbol("IGetDriverLicenseUseCase");