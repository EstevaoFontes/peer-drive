import { describe, it, vi, expect, beforeEach, type Mocked } from "vitest";
import { type Request } from "express";
// CONTROLLER
import { DriverLicenseController } from "./driver-license.controller.js";
// INTERFACES
import { ICreateDriverLicenseUsecase } from "../../interfaces/driver-license/create-driver-license-use-case.interface.js";
import { IGetDriverLicenseUseCase } from "../../interfaces/driver-license/get-driver-license-use-case.interface.js";
import { IRenewDriverLicenseUseCase } from "../../interfaces/driver-license/renew-driver-license-use-case.interface.js";
import { IUpdateDriverLicenseCategoryUseCase } from "../../interfaces/driver-license/update-driver-license-category-use-case.interface.js";
import { IDeleteDriverLicenseUseCase } from "../../interfaces/driver-license/delete-driver-license-use-case.interface.js";

import { UnauthorizedException } from "@nestjs/common";
import { DriveLicenseCategory } from "../../../domain/enums/driver-license-category.enum.js";


describe("Test Driver License Controller.", () => {

    type CreateDriverLicenseUsecaseMock = Mocked<ICreateDriverLicenseUsecase>;
    type GetDriverLicenseUseCaseMock = Mocked<IGetDriverLicenseUseCase>;
    type RenewDriverLicenseUseCaseMock = Mocked<IRenewDriverLicenseUseCase>;
    type UpdateDriverLicenseCategoryUseCaseMock = Mocked<IUpdateDriverLicenseCategoryUseCase>;
    type DeleteDriverLicenseUseCaseMock = Mocked<IDeleteDriverLicenseUseCase>;

    let createDriverLicenseUseCaseMock: CreateDriverLicenseUsecaseMock;
    let getDriverLicenseUseCaseMock: GetDriverLicenseUseCaseMock;
    let renewDriverLicenseUseCaseMock: RenewDriverLicenseUseCaseMock;
    let updateDriverLicenseCategoryUseCaseMock: UpdateDriverLicenseCategoryUseCaseMock;
    let deleteDriverLicenseUseCaseMock: DeleteDriverLicenseUseCaseMock;
    let controller: DriverLicenseController;


    const token = "121asd1as3d21as2d31asd3";

    const request = {
        cookies: {
            access_token: token
        }
    } as unknown as Request;

    beforeEach(() => {
        createDriverLicenseUseCaseMock = {
            execute: vi.fn()
        };

        getDriverLicenseUseCaseMock = {
            execute: vi.fn()
        };

        renewDriverLicenseUseCaseMock = {
            execute: vi.fn()
        };

        updateDriverLicenseCategoryUseCaseMock = {
            execute: vi.fn()
        };

        deleteDriverLicenseUseCaseMock = {
            execute: vi.fn()
        };

        controller = new DriverLicenseController(
            createDriverLicenseUseCaseMock,
            getDriverLicenseUseCaseMock,
            renewDriverLicenseUseCaseMock,
            updateDriverLicenseCategoryUseCaseMock,
            deleteDriverLicenseUseCaseMock
        );

    });


    describe("Test Create Driver License.", () => {

        const driverLicense = {

            registration: "12345678911",
            category: "AB",
            firstLicenseDate: new Date("2020-03-10"),
            expirationDate: new Date("2032-03-10")
        };

        it("Should Create an Driver License.", async () => {

            const response = await controller.create(driverLicense, request);

            expect(createDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token, driverLicense);

            expect(response).toEqual({ message: "Driver's license successfully created." });

        });

        it.each([
            {
                testCase: "Should Reject an invalid Registration",
                registration: "123456",
                category: "AB",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: new Date("2032-03-10"),
                expectedError: "O registro da habilitação deve conter exatamente 11 caracteres."
            },

            {
                testCase: "Should Reject an invalid Category",
                registration: "12345678911",
                category: "AA",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: new Date("2032-03-10"),
                expectedError: "A categoria é inválida."
            },

            {
                testCase: "Should Reject an invalid First License Date",
                registration: "12345678911",
                category: "AB",
                firstLicenseDate: "data-invalida",
                expirationDate: new Date("2032-03-10"),
                expectedError: "A data da primeira habilitação CNH é inválida."
            },

            {
                testCase: "Should Reject an invalid Expiration Date",
                registration: "12345678911",
                category: "AB",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: "data-invalida",
                expectedError: "A data de expiração da habilitação é inválida."
            },

            {
                testCase: "Should Reject if Expiration Date has less than First License Date",
                registration: "12345678911",
                category: "AB",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: new Date("2019-03-10"),
                expectedError: "A data de expiração não pode ser anterior à data da primeira habilitação."
            },
        ])("$testCase", async ({ registration, category, firstLicenseDate, expirationDate, expectedError }) => {

            const wrongInput = {
                registration,
                category,
                firstLicenseDate,
                expirationDate,
            };


            await expect(controller.create(wrongInput, request)).rejects.toThrow(expectedError);

            expect(createDriverLicenseUseCaseMock.execute).not.toHaveBeenCalled();

        });

        it("Should reject an invalid token.", async () => {

            createDriverLicenseUseCaseMock.execute.mockRejectedValue(
                new UnauthorizedException("Invalid token.")
            );

            await expect(controller.create(driverLicense, request))
                .rejects.toThrow("Invalid token.");

            expect(createDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token, driverLicense);
        });


        it("Should reject if access token is missing.", async () => {
            const requestWithoutToken = {
                cookies: {}
            } as unknown as Request;

            await expect(
                controller.create(driverLicense, requestWithoutToken)
            ).rejects.toThrow(UnauthorizedException);

            expect(createDriverLicenseUseCaseMock.execute).not.toHaveBeenCalled();
        });
    });


    describe("Get Driver License.", () => {

        const driverLicense = {

            registration: "12345678911",
            category: DriveLicenseCategory.AB,
            firstLicenseDate: new Date("2020-03-10"),
            expirationDate: new Date("2032-03-10")
        };

        it("Should Get Driver License Data,", async () => {

            getDriverLicenseUseCaseMock.execute.mockResolvedValue(driverLicense);

            const result = await controller.get(request);

            expect(getDriverLicenseUseCaseMock.execute).toHaveBeenCalledTimes(1);
            expect(getDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token);

            expect(result).toEqual(driverLicense);
        });

        it("Should Not Find Driver License.", async () => {

            getDriverLicenseUseCaseMock.execute.mockResolvedValue(null);

            await expect(controller.get(request)).rejects.toThrow("Driver's license not found.");

            expect(getDriverLicenseUseCaseMock.execute).toHaveBeenCalledTimes(1);
            expect(getDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token);
        });

        it("Should reject an invalid token.", async () => {

            getDriverLicenseUseCaseMock.execute.mockRejectedValue(
                new UnauthorizedException("Invalid token.")
            );

            await expect(controller.get(request))
                .rejects.toThrow("Invalid token.");

            expect(getDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token);
        });


        it("Should reject if access token is missing.", async () => {
            const requestWithoutToken = {
                cookies: {}
            } as unknown as Request;

            await expect(
                controller.get(requestWithoutToken)
            ).rejects.toThrow(UnauthorizedException);

            expect(getDriverLicenseUseCaseMock.execute).not.toHaveBeenCalled();
        });
    });


    describe("Test Renew Driver License.", () => {

        const input = {
            expirationDate: new Date("2035-03-10")
        };

        it("Should Renew Driver License.", async () => {

            const result = await controller.renew(input, request);

            expect(renewDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token, input);

            expect(renewDriverLicenseUseCaseMock.execute).toHaveBeenCalledTimes(1);
            expect(result).toEqual({ message: "Driver's license successfully renewed." });
        });

        it("Should Reject Expiration Date.", async () => {

            const wrongInput = {
                ...input,
                expirationDate: "Data-invalida"
            };

            await expect(controller.renew(wrongInput, request)).rejects.toThrow("A data de validade da CNH é inválida");

            expect(renewDriverLicenseUseCaseMock.execute).not.toHaveBeenCalled();
        });

        it("Should reject an invalid token.", async () => {

            renewDriverLicenseUseCaseMock.execute.mockRejectedValue(
                new UnauthorizedException("Invalid token.")
            );

            await expect(controller.renew(input, request))
                .rejects.toThrow("Invalid token.");

            expect(renewDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token, input);
        });


        it("Should reject if access token is missing.", async () => {
            const requestWithoutToken = {
                cookies: {}
            } as unknown as Request;

            await expect(
                controller.renew(input, requestWithoutToken)
            ).rejects.toThrow(UnauthorizedException);

            expect(renewDriverLicenseUseCaseMock.execute).not.toHaveBeenCalled();
        });
    });


    describe("Test Update Driver License Category.", () => {

        const input = {
            category: "AD"
        };

        it("Should Update Driver License Category.", async () => {

            const result = await controller.updateCategory(input, request);

            expect(updateDriverLicenseCategoryUseCaseMock.execute).toHaveBeenCalledWith(token, input);
            expect(updateDriverLicenseCategoryUseCaseMock.execute).toHaveBeenCalledTimes(1);

            expect(result).toEqual({ message: "Category successfully updated." });
        });

        it("Should Reject an Invalid Category.", async () => {

            const invalidInput = {
                ...input,
                category: "AF"
            };

            await expect(controller.updateCategory(invalidInput, request)).rejects.toThrow("A categoria é inválida");

            expect(updateDriverLicenseCategoryUseCaseMock.execute).not.toHaveBeenCalled();

        });


        it("Should reject an invalid token.", async () => {

            updateDriverLicenseCategoryUseCaseMock.execute.mockRejectedValue(
                new UnauthorizedException("Invalid token.")
            );

            await expect(controller.updateCategory(input, request))
                .rejects.toThrow("Invalid token.");

            expect(updateDriverLicenseCategoryUseCaseMock.execute).toHaveBeenCalledWith(token, input);
        });


        it("Should reject if access token is missing.", async () => {
            const requestWithoutToken = {
                cookies: {}
            } as unknown as Request;

            await expect(
                controller.updateCategory(input, requestWithoutToken)
            ).rejects.toThrow(UnauthorizedException);

            expect(updateDriverLicenseCategoryUseCaseMock.execute).not.toHaveBeenCalled();
        });
    });


    describe("Test Delete Driver License.", () => {

        it("Should Delete Driver License.", async () => {

            const result = await controller.delete(request);

            expect(deleteDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token);
            expect(deleteDriverLicenseUseCaseMock.execute).toHaveBeenCalledTimes(1);

            expect(result).toEqual({ message: "Driver License successfully deleted." });
        });

        it("Should reject an invalid token.", async () => {

            deleteDriverLicenseUseCaseMock.execute.mockRejectedValue(
                new UnauthorizedException("Invalid token.")
            );

            await expect(controller.delete(request))
                .rejects.toThrow("Invalid token.");

            expect(deleteDriverLicenseUseCaseMock.execute).toHaveBeenCalledWith(token);
        });


        it("Should reject if access token is missing.", async () => {
            const requestWithoutToken = {
                cookies: {}
            } as unknown as Request;

            await expect(
                controller.delete(requestWithoutToken)
            ).rejects.toThrow(UnauthorizedException);

            expect(deleteDriverLicenseUseCaseMock.execute).not.toHaveBeenCalled();
        });

    });


});