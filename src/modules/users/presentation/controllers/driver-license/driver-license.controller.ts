import {
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    Inject,
    Req,
    Body,
    BadRequestException,
    UnauthorizedException,
    NotFoundException,
} from "@nestjs/common";
import { type Request } from "express";

// SCHEMAS
import { createDriverLicenseSchema } from "../../schemas/driverLicense/create-driver-license.schema.js";
import { renewDriverLicenseSchema } from "../../schemas/driverLicense/renew-driver-license.schema.js";
import { updateDriverLicenseCategorySchema } from "../../schemas/driverLicense/update-driver-license-category.schema.js";
// INTERFACE
import { type ICreateDriverLicenseUsecase, CREATE_DRIVER_LICENSE_USE_CASE_TOKEN } from "../../interfaces/driver-license/create-driver-license-use-case.interface.js";
import { type IGetDriverLicenseUseCase, GET_DRIVER_LICENSE_USE_CASE_TOKEN } from "../../interfaces/driver-license/get-driver-license-use-case.interface.js";
import { type IRenewDriverLicenseUseCase, RENEW_DRIVER_LICENSE_USE_CASE_TOKEN } from "../../interfaces/driver-license/renew-driver-license-use-case.interface.js";
import { type IUpdateDriverLicenseCategoryUseCase, UPDATE_DRIVER_LICENSE_CATEGORY_USE_CASE_TOKEN } from "../../interfaces/driver-license/update-driver-license-category-use-case.interface.js";
import { type IDeleteDriverLicenseUseCase, DELETE_DRIVER_LICENSE_USE_CASE_TOKEN } from "../../interfaces/driver-license/delete-driver-license-use-case.interface.js";
// DTO
import type { GetDriverLicenseOutPutDTO } from "../../../use_cases/driver-license/get/get-driver-license-data.use-case.js";


@Controller("driver-license")
export class DriverLicenseController {
    constructor(
        @Inject(CREATE_DRIVER_LICENSE_USE_CASE_TOKEN)
        private readonly createDriverLicense: ICreateDriverLicenseUsecase,

        @Inject(GET_DRIVER_LICENSE_USE_CASE_TOKEN)
        private readonly getDriverLicense: IGetDriverLicenseUseCase,

        @Inject(RENEW_DRIVER_LICENSE_USE_CASE_TOKEN)
        private readonly renewDriverLicense: IRenewDriverLicenseUseCase,

        @Inject(UPDATE_DRIVER_LICENSE_CATEGORY_USE_CASE_TOKEN)
        private readonly updateDriverLicenseCategory: IUpdateDriverLicenseCategoryUseCase,

        @Inject(DELETE_DRIVER_LICENSE_USE_CASE_TOKEN)
        private readonly deleteDriverLicense: IDeleteDriverLicenseUseCase,
    ) { }


    @Post("create-driver-license")
    async create(@Body() body: unknown, @Req() request: Request): Promise<{ message: string }> {

        const token = request.cookies?.access_token;

        if (!token) {
            throw new UnauthorizedException("There was an issue with access.");
        }
        const result = createDriverLicenseSchema.safeParse(body);


        if (!result.success) {
            throw new BadRequestException(result.error.issues[0].message);
        }

        await this.createDriverLicense.execute(token, result.data);


        return { message: "Driver's license successfully created." };

    }


    @Get("get-driver-license")
    async get(@Req() request: Request): Promise<GetDriverLicenseOutPutDTO> {

        const token = request.cookies?.access_token;

        if (!token) {
            throw new UnauthorizedException("There was an issue with access.");
        }

        const data = await this.getDriverLicense.execute(token);

        if (!data) {
            throw new NotFoundException("Driver's license not found.");
        }

        return {
            registration: data.registration,
            category: data.category,
            firstLicenseDate: data.firstLicenseDate,
            expirationDate: data.expirationDate
        };

    }


    @Patch("renew-driver-license")
    async renew(@Body() body: unknown, @Req() request: Request): Promise<{ message: string }> {

        const token = request.cookies?.access_token;

        if (!token) {
            throw new UnauthorizedException("There was an issue with access.");
        }
        const result = renewDriverLicenseSchema.safeParse(body);

        if (!result.success) {
            throw new BadRequestException(result.error.issues[0].message);
        }

        await this.renewDriverLicense.execute(token, result.data);


        return { message: "Driver's license successfully renewed." };

    }

    @Patch("update-category-driver-license")
    async updateCategory(@Body() body: unknown, @Req() request: Request): Promise<{ message: string }> {

        const token = request.cookies?.access_token;

        if (!token) {
            throw new UnauthorizedException("There was an issue with access.");
        }
        const result = updateDriverLicenseCategorySchema.safeParse(body);

        if (!result.success) {
            throw new BadRequestException(result.error.issues[0].message);
        }

        await this.updateDriverLicenseCategory.execute(token, result.data);


        return { message: "Category successfully updated." };

    }

    @Delete("delete-driver-license")
    async delete(@Req() request: Request): Promise<{ message: string }> {

        const token = request.cookies?.access_token;

        if (!token) {
            throw new UnauthorizedException("There was an issue with access.");
        }

        await this.deleteDriverLicense.execute(token);


        return { message: "Driver License successfully deleted." };
    }
}