export interface GetVehicleOutputDTO {
    type: string,
    model: string,
    brand: string,
    year: number,
    dailyRate: number,
    imageUrl: string[],
    chosenPurpose: string[],
}