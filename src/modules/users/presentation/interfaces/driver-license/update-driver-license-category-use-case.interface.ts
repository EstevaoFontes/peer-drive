import { UpdateDriverLicenseCategoryDTO } from "../../../use_cases/driver-license/update/update-driver-license-category.use-case.js";

export interface IUpdateDriverLicenseCategoryUseCase {
    execute(token: string, input: UpdateDriverLicenseCategoryDTO): Promise<void>
}

export const UPDATE_DRIVER_LICENSE_CATEGORY_USE_CASE_TOKEN = Symbol("IUpdateDriverLicenseCategoryUseCase");