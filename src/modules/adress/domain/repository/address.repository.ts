import { Address } from "../entities/address.entity.js";

interface UpdateAddres {
    zipcode: string
    neighborhood: string
    city: string
    country: string
    street: string
    state: string
    number: number | null
}

export interface IAddressRepository {
    create(address: Address): Promise<void>
    update(addressId: string, input: Partial<UpdateAddres>): Promise<void>
    delete(addressId: string): Promise<void>
    getAddress(addressId: string): Promise<Address>
    getAllAddress(): Promise<Address[]>
}