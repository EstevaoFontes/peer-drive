import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";
import { createTestUser } from "./helpers/create-user.helper.js";
import { getRecoveryCodeFromMailpit } from "./helpers/mailpit.helper.js";
import { sequelize } from "../src/modules/core/infrastructure/database/sequelize.js";

describe("Auth Controller (e2e)", () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterAll(async () => {
        try {
            await sequelize.query(`
            TRUNCATE TABLE "driverLicense", "users"
            RESTART IDENTITY CASCADE;
        `);
        } finally {
            await app.close();
        }
    });

    describe("Login user test e2e.", () => {

        it("Should authorization login user.", async () => {

            const user = await createTestUser(app);

            const response = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(response.status).toBe(200);

            const cookies = response.headers["set-cookie"] as unknown as string[];

            expect(
                cookies.some(cookie => cookie.startsWith("access_token="))
            ).toBe(true);

        });

        it("Should reject login if password is wrong.", async () => {
            const user = await createTestUser(app);

            const response = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: "12345678910",
                });

            expect(response.status).toBe(400);
            expect(response.body.accessToken).toBeUndefined();
        });

        it("Should reject login if email is wrong.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: "joacir@gmail.com",
                    password: "123456789",
                });

            expect(response.status).toBe(400);
            expect(response.body.accessToken).toBeUndefined();
        });

        it("Should reject login if email is empty.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: "",
                    password: "123456",
                });

            expect(response.status).toBe(400);
            expect(response.body.accessToken).toBeUndefined();
        });

        it("Should reject login if password is empty.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: "teste@example.com",
                    password: "",
                });

            expect(response.status).toBe(400);
            expect(response.body.accessToken).toBeUndefined();
        });

        it("Should reject login if email and password are missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: "",
                    password: "",
                });

            expect(response.status).toBe(400);
            expect(response.body.accessToken).toBeUndefined();
        });

        it("Should reject login if request body is missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/login");

            expect(response.status).toBe(400);
            expect(response.body.accessToken).toBeUndefined();
        });
    });

    describe("Test Forgot Password", () => {

        // REQUEST FORGOT PASSWORD

        it("Should send code to email.", async () => {
            const user = await createTestUser(app);

            const response = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: user.email,
                });

            expect(response.status).toBe(200);
        });

        it("Should reject if email is empty.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: "",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if email format is invalid.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: "invalid-email",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if email is missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({});

            expect(response.status).toBe(400);
        });

        it("Should reject if request body is missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/request-forgot-password");

            expect(response.status).toBe(400);
        });

        it("Should not reveal whether an email exists.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: "nonexistent-user@example.com",
                });

            expect(response.status).toBe(200);
        });

        // CONFIRM FORGOT PASSWORD

        it("Should confirm code and change password.", async () => {
            const user = await createTestUser(app);

            const requestResponse = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: user.email,
                });

            expect(requestResponse.status).toBe(200);

            const code = await getRecoveryCodeFromMailpit(user.email);

            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code,
                    newPassword: "123456",
                    confirmNewPassword: "123456",
                });

            expect(response.status).toBe(200);

            const loginResponse = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: "123456",
                });

            expect(loginResponse.status).toBe(200);
        });

        it("Should reject if code expired.", async () => {
            const user = await createTestUser(app);

            const requestResponse = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: user.email,
                });

            expect(requestResponse.status).toBe(200);

            const code = await getRecoveryCodeFromMailpit(user.email);

            await new Promise(resolve => setTimeout(resolve, 2500));

            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code,
                    newPassword: "123456",
                    confirmNewPassword: "123456",
                });

            expect(response.status).toBe(404);
        });

        it("Should reject wrong code.", async () => {
            const user = await createTestUser(app);

            const requestResponse = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: user.email,
                });

            expect(requestResponse.status).toBe(200);

            const realCode = await getRecoveryCodeFromMailpit(user.email);

            const wrongCode = realCode === "000000"
                ? "000001"
                : "000000";

            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code: wrongCode,
                    newPassword: "123456",
                    confirmNewPassword: "123456",
                });

            expect(response.status).toBe(404);
        });

        it("Should reject if recovery code has already been used.", async () => {
            const user = await createTestUser(app);

            const requestResponse = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: user.email,
                });

            expect(requestResponse.status).toBe(200);

            const code = await getRecoveryCodeFromMailpit(user.email);

            const firstResponse = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code,
                    newPassword: "123456",
                    confirmNewPassword: "123456",
                });

            expect(firstResponse.status).toBe(200);

            const secondResponse = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code,
                    newPassword: "654321",
                    confirmNewPassword: "654321",
                });

            expect(secondResponse.status).toBe(404);

            const loginResponse = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: "123456",
                });

            expect(loginResponse.status).toBe(200);
        });

        it("Should reject if passwords are not equal.", async () => {
            const user = await createTestUser(app);

            const requestResponse = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: user.email,
                });

            expect(requestResponse.status).toBe(200);

            const code = await getRecoveryCodeFromMailpit(user.email);

            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code,
                    newPassword: "1234567",
                    confirmNewPassword: "123456",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if passwords fall outside the validation criteria.", async () => {
            const user = await createTestUser(app);

            const requestResponse = await request(app.getHttpServer())
                .post("/auth/request-forgot-password")
                .send({
                    email: user.email,
                });

            expect(requestResponse.status).toBe(200);

            const code = await getRecoveryCodeFromMailpit(user.email);

            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code,
                    newPassword: "123",
                    confirmNewPassword: "123",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if code is empty.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code: "",
                    newPassword: "123456",
                    confirmNewPassword: "123456",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if code is missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    newPassword: "123456",
                    confirmNewPassword: "123456",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if passwords are empty.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code: "123456",
                    newPassword: "",
                    confirmNewPassword: "",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if newPassword is missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code: "123456",
                    confirmNewPassword: "123456",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if confirmNewPassword is missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password")
                .send({
                    code: "123456",
                    newPassword: "123456",
                });

            expect(response.status).toBe(400);
        });

        it("Should reject if request body is missing.", async () => {
            const response = await request(app.getHttpServer())
                .post("/auth/confirm-forgot-password");

            expect(response.status).toBe(400);
        });
    });
});
