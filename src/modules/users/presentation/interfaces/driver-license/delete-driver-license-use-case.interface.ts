export interface IDeleteDriverLicenseUseCase {
    execute(token: string): Promise<void>
}

export const DELETE_DRIVER_LICENSE_USE_CASE_TOKEN = Symbol("IDeleteDriverLicenseUseCase");