import { AddressId } from "../value-object/address-id.value.object.js";

export interface IcreateAddres {
    zipcode: string
    neighborhood: string
    city: string
    country: string
    street: string
    state: string
    number: number | null
}


export interface IRestoreAddres {
    id: string
    zipcode: string
    neighborhood: string
    city: string
    country: string
    street: string
    state: string
    number: number | null
}

export class Address {
    constructor(
        private readonly _id: AddressId,
        private _zipcode: string,
        private _neighborhood: string,
        private _city: string,
        private _country: string,
        private _street: string,
        private _state: string,
        private _number: number | null
    ) { }


    get id(): AddressId {
        return this._id;
    }

    get zipcode(): string {
        return this._zipcode;
    }

    get neighborhood(): string {
        return this._neighborhood;
    }

    get city(): string {
        return this._city;
    }

    get country(): string {
        return this._country;
    }

    get street(): string {
        return this._street;
    }

    get state(): string {
        return this._state;
    }

    get number(): number | null {
        return this._number;
    }

    static create(input: IcreateAddres): Address {

        if (!input.city) {
            throw new Error("The city is required.");
        }

        if (!input.country) {
            throw new Error("The Country is required.");
        }

        if (!input.neighborhood) {
            throw new Error("The neighborhood is required.");
        }

        if (!input.state) {
            throw new Error("The state is required.");
        }

        if (!input.street) {
            throw new Error("The street is required.");
        }

        if (!input.zipcode) {
            throw new Error("The zipcode is required.");
        }

        const address = new Address(
            new AddressId(),
            input.zipcode,
            input.neighborhood,
            input.city,
            input.country,
            input.street,
            input.state,
            input.number ?? null
        );

        return address;
    }

    static restore(data: IRestoreAddres): Address {

        const address = new Address(
            new AddressId(data.id),
            data.zipcode,
            data.neighborhood,
            data.city,
            data.country,
            data.street,
            data.state,
            data.number ?? null
        );

        return address;
    }
}