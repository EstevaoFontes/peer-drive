import { vehicleType } from "../enums/vehicle-types.enum.js";
import { rentalPurpose } from "../enums/rental-purpose.enum.js";

export const typeAcceptedPurpose: Record<vehicleType, rentalPurpose[]> = {
    [vehicleType.CAR]: [
        rentalPurpose.APP_RIDES,
        rentalPurpose.TOUR,
        rentalPurpose.DELIVERIES,
        rentalPurpose.TRIPS
    ],
    [vehicleType.MOTORCYCLE]: [
        rentalPurpose.APP_RIDES,
        rentalPurpose.TOUR,
        rentalPurpose.DELIVERIES,
        rentalPurpose.TRIPS
    ],
    [vehicleType.SUV]: [
        rentalPurpose.APP_RIDES,
        rentalPurpose.TOUR,
        rentalPurpose.DELIVERIES,
        rentalPurpose.TRIPS
    ],
    [vehicleType.TRUCK]: [
        rentalPurpose.CONSTRUCTION,
        rentalPurpose.FREIGHT
    ],
    [vehicleType.PICKUP]: [
        rentalPurpose.APP_RIDES,
        rentalPurpose.TOUR,
        rentalPurpose.DELIVERIES,
        rentalPurpose.TRIPS,
        rentalPurpose.CONSTRUCTION,
        rentalPurpose.FREIGHT
    ],
};

export class ChonsenPurpose {
    private _value: rentalPurpose[];

    constructor(
        private readonly _type: vehicleType,
        value: rentalPurpose[]
    ) {
        this._value = [...value];

        if (!this._value || this._value.length === 0) {
            throw new Error("At least one rental purpose must be selected.");
        }

        if (new Set(this._value).size !== this._value.length) {
            throw new Error("Duplicate rental purposes are not allowed.");
        }

        if (this._value.some(
            item => !Object.values(rentalPurpose).includes(item)
        )) {
            throw new Error("This type of purpose is not accepted.");
        }

        this.validate();
    }

    get value(): rentalPurpose[] {
        return [...this._value];
    }

    accepts(purpose: rentalPurpose): boolean {
        return this._value.includes(purpose);
    }

    addPurpose(purpose: rentalPurpose[]): void {

        if (purpose.length === 0) {
            throw new Error("No purposes provided.");
        }

        if (new Set(purpose).size !== purpose.length) {
            throw new Error("Duplicate purposes are not allowed.");
        }

        for (const item of purpose) {

            if (this._value.includes(item)) {
                throw new Error("This purpose has already been added.");
            }

            if (!Object.values(rentalPurpose).includes(item)) {
                throw new Error("Purpose is not accepted.");
            }

            if (!typeAcceptedPurpose[this._type].includes(item)) {
                throw new Error("This vehicle type does not accept this purpose.");
            }
        }

        for (const item of purpose) {
            this._value.push(item);
        }
    }

    removePurpose(purpose: rentalPurpose[]): void {

        if (purpose.length === 0) {
            throw new Error("No Purpose provided.");
        }

        if (new Set(purpose).size !== purpose.length) {
            throw new Error("Duplicate Purposes are not allowed.");
        }

        if (this._value.length - purpose.length < 1) {
            throw new Error("At least one Purpose must be maintained.");
        }

        for (const item of purpose) {
            if (!this._value.includes(item)) {
                throw new Error("Purpose not found.");
            }
        }

        for (const item of purpose) {

            const index = this._value.indexOf(item);

            this._value.splice(index, 1);
        }
    }

    private validate(): void {
        const acceptedPurposes = typeAcceptedPurpose[this._type];

        if (!acceptedPurposes) {
            throw new Error("Invalid vehicle type.");
        }

        if (this._value.some(
            purpose => !acceptedPurposes.includes(purpose)
        )) {
            throw new Error("This vehicle type does not accept this purpose.");
        }
    }
}