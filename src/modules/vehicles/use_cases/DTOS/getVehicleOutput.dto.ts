
export interface GetVehicleOutPutDTO {
    vehicle: vehicleOutPutDTO
    address: addressOutPut | null
}

export interface vehicleOutPutDTO {
    id: string
    type: string
    model: string
    brand: string
    year: number
    dailyRate: number
    imageUrl: { url: string, publicId: string }[]
    chosenPurpose: string[]
    isRentalEnabled: boolean
    addressId: string | null
}

export interface addressOutPut {
    city: string
    neighborhood: string
    state: string
}