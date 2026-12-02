import { Controller, Post, Body, Res, BadRequestException, Inject, HttpCode, HttpStatus } from "@nestjs/common";
import type { Response } from "express";
// SCHEMAS
import { loginUserSchema } from "../../schemas/user/login-user.schemas.js";
import { requestForgotPasswordSchema } from "../../schemas/user/request-forgot-password.schema.js";
import { confirmForgotPasswordSchema } from "../../schemas/user/confirm-forgot-password.schema.js";
// INTERFACES
import { type ILoginUserUseCase, LOGIN_USER_USE_CASE_TOKEN } from "../../interfaces/user/login-user-use-case.interface.js";
import { type IRequestForgotPasswordUseCase, REQUEST_FORGOT_PASSWORD_USE_CASE_TOKEN } from "../../interfaces/user/request-forgot-password.interface.js";
import { type IConfirmForgotPasswordUseCase, CONFIRM_FORGOT_PASSWORD_USE_CASE_TOKEN } from "../../interfaces/user/confirm-forgot-password.interface.js";


@Controller("auth")
export class AuthController {

    constructor(
        @Inject(LOGIN_USER_USE_CASE_TOKEN)
        private readonly loginUserUseCase: ILoginUserUseCase,

        @Inject(REQUEST_FORGOT_PASSWORD_USE_CASE_TOKEN)
        private readonly forgotPasswordUseCase: IRequestForgotPasswordUseCase,

        @Inject(CONFIRM_FORGOT_PASSWORD_USE_CASE_TOKEN)
        private readonly confirmForgotPasswordUseCase: IConfirmForgotPasswordUseCase
    ) { }

    @Post("login")
    @HttpCode(HttpStatus.OK)
    async login(@Body() body: unknown,  @Res({ passthrough: true }) response: Response): Promise<void> {

        const result = loginUserSchema.safeParse(body);

        if (!result.success) {
            throw new BadRequestException(result.error.issues[0].message);
        }

        const { accessToken } = await this.loginUserUseCase.execute(result.data);

        response.cookie("access_token", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });
    }



    @Post("request-forgot-password")
    @HttpCode(HttpStatus.OK)
    async requestForgotPassword(@Body() body: unknown): Promise<{ message: string }> {

        const result = requestForgotPasswordSchema.safeParse(body);

        if (!result.success) {
            throw new BadRequestException(result.error.issues[0].message);
        }

        await this.forgotPasswordUseCase.execute(result.data);

        return { message: "Se o e-mail estiver cadastrado, você receberá as instruções para redefinir sua senha." };

    }


    @Post("confirm-forgot-password")
    @HttpCode(HttpStatus.OK)
    async confirmForgotPassword(@Body() body: unknown): Promise<{ message: string }> {

        const result = confirmForgotPasswordSchema.safeParse(body);

        if (!result.success) {
            throw new BadRequestException(result.error.issues[0].message);
        }

        await this.confirmForgotPasswordUseCase.execute(result.data);

        return { message: "Sua senha foi alterada com sucesso, você já pode fazer o login com a nova senha." };

    }

}