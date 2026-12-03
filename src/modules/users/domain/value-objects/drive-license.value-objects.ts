import { UserId } from "./id-create.value-objects.js";
import { DriveLicenseCategory } from "../enums/driver-license-category.enum.js";
import { DomainError } from "../error/domain-error.js";

export interface ICreateDriverLicense {
    userId: UserId
    registration: string
    category: DriveLicenseCategory
    firstLicenseDate: Date,
    expirationDate: Date
}

interface IRestoreDriverLicense {
    userId: UserId
    registration: string
    category: DriveLicenseCategory
    firstLicenseDate: Date,
    expirationDate: Date
}

export class DriverLicense {
    private constructor(
        private readonly _userId: UserId,
        private readonly _registration: string,
        private _category: DriveLicenseCategory,
        private readonly _firstLicenseDate: Date,
        private _expirationDate: Date,

    ) { }

    get userId(): UserId {
        return this._userId;
    }

    get registration(): string {
        return this._registration;
    }

    get category(): DriveLicenseCategory {
        return this._category;
    }

    get firstLicenseDate(): Date {
        return new Date(this._firstLicenseDate);
    }

    get expirationDate(): Date {
        return new Date(this._expirationDate);
    }

    static create(input: ICreateDriverLicense): DriverLicense {

        if (!input.userId) {
            throw new DomainError(
                "Erro ao criar a Carteira de Habilitação.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        if (!input.registration?.trim()) {
            throw new DomainError(
                "O número de registro não pode ser vazio.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        if (!input.category) {
            throw new DomainError(
                "Uma categoria deve ser selecionada.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        if (!Object.values(DriveLicenseCategory).includes(input.category)) {
            throw new DomainError(
                "A categoria informada é inválida.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        if (!input.firstLicenseDate) {
            throw new DomainError(
                "A data da primeira habilitação deve ser passada.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        if (!input.expirationDate) {
            throw new DomainError(
                "A data de expiração deve ser passada.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        if (
            !(input.expirationDate instanceof Date) ||
            !(input.firstLicenseDate instanceof Date) ||
            Number.isNaN(input.expirationDate.getTime()) ||
            Number.isNaN(input.firstLicenseDate.getTime())
        ) {
            throw new DomainError(
                "Datas mal formatadas.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        if (input.expirationDate.getTime() <= input.firstLicenseDate.getTime()) {
            throw new DomainError(
                "A data de expiração não pode ser menor que a data da primeira habilitação.",
                "DRIVER_LICENSE_CREATE_NOT_ALLOWED"
            );
        }

        return new DriverLicense(
            input.userId,
            input.registration,
            input.category,
            input.firstLicenseDate,
            input.expirationDate
        );
    }


    static restore(dataBaseInput: IRestoreDriverLicense): DriverLicense {
        return new DriverLicense(
            dataBaseInput.userId,
            dataBaseInput.registration,
            dataBaseInput.category,
            dataBaseInput.firstLicenseDate,
            dataBaseInput.expirationDate
        );
    }


    public renewal(newexpirationDate: Date): void {

        if (!(newexpirationDate instanceof Date) || Number.isNaN(newexpirationDate.getTime())) {
            throw new DomainError(
                "Datas mal formatadas.",
                "DRIVER_LICENSE_RENEWAL_NOT_ALLOWED"
            );
        }

        if (newexpirationDate.getTime() <= this._expirationDate.getTime()) {
            throw new DomainError(
                "A nova data de expiração deve ser posterior à data atual.",
                "DRIVER_LICENSE_RENEWAL_NOT_ALLOWED"
            );
        }

        const oneDayInMs = 1000 * 60 * 60 * 24;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const actualExpiredDate = new Date(this._expirationDate);
        actualExpiredDate.setHours(0, 0, 0, 0);

        const differenceInMs = Math.abs(actualExpiredDate.getTime() - today.getTime());
        const differenceInDays = Math.ceil(differenceInMs / oneDayInMs);

        if (differenceInDays > 3) {
            throw new DomainError(
                "A renovação só pode ser realizada quando faltarem 3 dias ou menos para o vencimento.",
                "DRIVER_LICENSE_RENEWAL_NOT_ALLOWED"
            );
        }

        this._expirationDate = newexpirationDate;
    }


    public addNewCategory(newCategory: DriveLicenseCategory): void {

        if (!Object.values(DriveLicenseCategory).includes(newCategory)) {
            throw new DomainError(
                "A categoria informada é inválida.",
                "UPDATE_NEW_CATEGORY_NOT_ALLOWED"
            );
        }

        if (newCategory == this._category) {
            throw new DomainError(
                "A nova categoria não pode ser a mesma da anterior.",
                "UPDATE_NEW_CATEGORY_NOT_ALLOWED"
            );
        }

        this._category = newCategory;
    }
}