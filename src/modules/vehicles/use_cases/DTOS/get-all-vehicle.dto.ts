export interface GetAllUserVehicleDataOutPutDTO {
    type: string,
    model: string,
    brand: string,
    year: number,
    dailyRate: number,
    imageUrl: string[],
}

export interface GetAllVehicleOutputDTO{
    allVehicle: GetAllUserVehicleDataOutPutDTO[]
}

