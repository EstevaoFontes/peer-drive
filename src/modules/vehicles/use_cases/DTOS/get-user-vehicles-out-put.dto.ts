export interface GetVehicleOutPutDTO {
    id: string
    type: string,
    model: string,
    brand: string,
    year: number,
    dailyRate: number,
    imageUrl: string[],
    chosenPurpose: string[],
    isRentalEnabled: boolean
}