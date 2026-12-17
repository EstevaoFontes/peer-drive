import { Address } from "../entities/address.entity.js";
import { type ITransactionContext } from "../../../core/services/sequelize-transaction-manager.service.interface.js";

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
    create(address: Address, transaction?: ITransactionContext): Promise<void>
    update(addressId: string, input: Partial<UpdateAddres>): Promise<void>
    delete(addressId: string): Promise<void>
    getAddress(addressId: string): Promise<Address>
    getAllAddress(): Promise<Address[]>
}

export const ADDRESS_REPOSITORY_TOKEN = Symbol("IAddressRepository");