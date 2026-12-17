import { GetVehicleOutPutDTO } from "./getVehicleOutput.dto.js";

export interface GetAllVehicleOutputDTO {
    vehicles: (
        Omit<GetVehicleOutPutDTO, "vehicle"> & {
            vehicle: Omit<GetVehicleOutPutDTO["vehicle"], "isRentalEnabled" | "addressId">
        }
    )[]
}