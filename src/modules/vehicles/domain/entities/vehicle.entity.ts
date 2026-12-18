import { VehicleId } from "../value-objects/vehicle-id.value-objects.js";
import { UserId } from "../../../users/domain/value-objects/id-create.value-objects.js";
import { vehicleType } from "../enums/vehicle-types.enum.js";
import { ChonsenPurpose } from "../value-objects/chosen-purpose.value-object.js";
import { rentalPurpose } from "../enums/rental-purpose.enum.js";
import { ImagesUrl, type VehicleImage } from "../value-objects/images.values.object.js";
import { AddressId } from "../../../adress/domain/value-object/address-id.value.object.js";


export interface ICreateVehicle {
    ownerId: UserId
    type: vehicleType
    model: string
    brand: string
    year: number
    dailyRate: number
    imageUrl: VehicleImage[]
    chosenPurpose: rentalPurpose[]
    addressId: AddressId | null
}

interface IVehicleRestored {
    id: string,
    ownerId: string,
    type: vehicleType,
    model: string,
    brand: string,
    year: number,
    dailyRate: number,
    imageUrl: VehicleImage[],
    isAvailable: boolean,
    chosenPurpose: rentalPurpose[],
    isRentalEnabled: boolean
    addressId: string | null
}


export class Vehicle {

    constructor(
        private readonly _id: VehicleId,
        private readonly _ownerId: UserId,
        private readonly _type: vehicleType,
        private _model: string,
        private _brand: string,
        private _year: number,
        private _dailyRate: number,
        private _imageUrl: ImagesUrl,
        private _isAvailable: boolean = true,
        private _chosenPurpose: ChonsenPurpose,
        private _isRentalEnabled: boolean = true,
        private _addressId: AddressId | null
    ) { }


    get type(): vehicleType {
        return this._type;
    }

    get model(): string {
        return this._model;
    }

    get brand(): string {
        return this._brand;
    }

    get year(): number {
        return this._year;
    }

    get dailyRate(): number {
        return this._dailyRate;
    }

    get isAvailable(): boolean {
        return this._isAvailable;
    }

    get imageUrl(): ImagesUrl {
        return this._imageUrl;
    }

    get id(): VehicleId {
        return this._id;
    }

    get ownerId(): UserId {
        return this._ownerId;
    }

    get chosenPurpose(): ChonsenPurpose {
        return this._chosenPurpose;
    }

    get isRentalEnabled(): boolean {
        return this._isRentalEnabled;
    }

    get addressId(): AddressId | null {
        return this._addressId;
    }



    static createVehicle(input: ICreateVehicle): Vehicle {

        if (!input.ownerId) {
            throw new Error("Owner is required.");
        }

        if (!Object.values(vehicleType).includes(input.type)) {
            throw new Error("Invalid vehicle type.");
        }

        if (!input.model?.trim()) {
            throw new Error("Model is required.");
        }

        if (!input.brand?.trim()) {
            throw new Error("Brand is required.");
        }

        if (!Number.isFinite(input.dailyRate) || input.dailyRate <= 0) {
            throw new Error("Invalid daily rate.");
        }

        if (!Number.isInteger(input.year) || input.year <= 0) {
            throw new Error("Invalid vehicle year.");
        }

        const chosen_purpose = new ChonsenPurpose(input.type, input.chosenPurpose);

        const image_url = new ImagesUrl(input.imageUrl);

        const vehicle = new Vehicle(
            new VehicleId(),
            input.ownerId,
            input.type,
            input.model,
            input.brand,
            input.year,
            input.dailyRate,
            image_url,
            true,
            chosen_purpose,
            true,
            input.addressId
        );

        return vehicle;

    }


    public rent(): void {

        if (!this._isAvailable) {
            throw new Error("This Vehicle is already rented.");
        }

        if (!this._isRentalEnabled) {
            throw new Error("This vehicle is not enabled for rental.");
        }

        this._isAvailable = false;
    };


    public returnVehicle(): void {

        if (this._isAvailable) {
            throw new Error("This vehicle is now available.");
        }

        this._isAvailable = true;
    };

    public disableRental(): void {
        this._isRentalEnabled = false;
    }


    public enableRental(): void {
        this._isRentalEnabled = true;
    }


    static restore(input: IVehicleRestored): Vehicle {
        return new Vehicle(
            new VehicleId(input.id),
            new UserId(input.ownerId),
            input.type,
            input.model,
            input.brand,
            input.year,
            input.dailyRate,
            new ImagesUrl(input.imageUrl),
            input.isAvailable,
            new ChonsenPurpose(input.type, input.chosenPurpose),
            input.isRentalEnabled,
            input.addressId !== null ? new AddressId(input.addressId) : null
        );
    }

    public updateIdAdress(addressId: AddressId | null): void {
        this._addressId = addressId;
    }

}