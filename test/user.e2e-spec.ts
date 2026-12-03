import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";
import { createTestUser } from "./helpers/create-user.helper.js";
import { sequelize } from "../src/modules/core/infrastructure/database/sequelize.js";
import cookieParser from "cookie-parser";
import { getRecoveryCodeFromMailpit } from "./helpers/mailpit.helper.js";


describe("User Controller (e2e)", () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();

        app.use(cookieParser());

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

    describe("Create User.", () => {

        it("Should create a user", async () => {

            const response = await request(app.getHttpServer())
                .post("/user/create")
                .send({
                    name: "Pedro",
                    email: "pedro1@gmail.com",
                    cpf: "72587228905",
                    phoneNumber: "11973525388",
                    isContractAccepted: true,
                    password: "123456789",
                    confirmPassword: "123456789"
                });

            expect(response.status).toBe(201);
        });

        it.each([
            {
                testCase: "Should Reject Invalid Name.",
                name: "Pe",
                email: "pedro2@gmail.com",
                cpf: "72587228905",
                phoneNumber: "11973525388",
                isContractAccepted: true,
                password: "123456789",
                confirmPassword: "123456789"
            },
            {
                testCase: "Should Reject Invalid Email.",
                name: "Pedro",
                email: "pedrogmail.com",
                cpf: "72587228905",
                phoneNumber: "11973525388",
                isContractAccepted: true,
                password: "123456789",
                confirmPassword: "123456789"
            },
            {
                testCase: "Should Reject Invalid CPF.",
                name: "Pedro",
                email: "pedro3@gmail.com",
                cpf: "123456789131",
                phoneNumber: "11973525388",
                isContractAccepted: true,
                password: "123456789",
                confirmPassword: "123456789"
            },
            {
                testCase: "Should Reject Invalid Phone Number",
                name: "Pedro",
                email: "pedro4@gmail.com",
                cpf: "72587228905",
                phoneNumber: "1193514785",
                isContractAccepted: true,
                password: "123456789",
                confirmPassword: "123456789"
            },
            {
                testCase: "Should Reject id Contract is not accepted.",
                name: "Pedro",
                email: "pedro5@gmail.com",
                cpf: "72587228905",
                phoneNumber: "11973525388",
                isContractAccepted: false,
                password: "123456789",
                confirmPassword: "123456789"
            },
            {
                testCase: "Should Reject Invalid Password.",
                name: "Pedro",
                email: "pedro6@gmail.com",
                cpf: "72587228905",
                phoneNumber: "11973525388",
                isContractAccepted: true,
                password: "1234",
                confirmPassword: "123456789"
            },
            {
                testCase: "Should Reject if password is not equal.",
                name: "Pedro",
                email: "pedro7@gmail.com",
                cpf: "72587228905",
                phoneNumber: "11973525388",
                isContractAccepted: true,
                password: "1234567891",
                confirmPassword: "123456789"
            },

        ])("$testCase", async ({ email, name, cpf, phoneNumber, isContractAccepted, password, confirmPassword }) => {

            const response = await request(app.getHttpServer())
                .post("/user/create")
                .send({
                    name,
                    email,
                    cpf,
                    phoneNumber,
                    isContractAccepted,
                    password,
                    confirmPassword
                });


            expect(response.status).toBe(400);

        });


        it("Should Reject Empty Body.", async () => {
            const response = await request(app.getHttpServer())
                .post("/user/create")
                .send({});

            expect(response.status).toBe(400);
        });

    });


    describe("Test change name.", () => {

        it("Should Change Name.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .patch("/user/change-name")
                .set("Cookie", accessTokenCookie!)
                .send({
                    name: "Jorge"
                });


            expect(response.status).toBe(200);

        });


        it("Should Reject Invalid Name.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .patch("/user/change-name")
                .set("Cookie", accessTokenCookie!)
                .send({
                    name: "Jo"
                });


            expect(response.status).toBe(400);

        });

        it("Should Reject Empty Body.", async () => {
            const response = await request(app.getHttpServer())
                .post("/user/change-name")
                .send({});

            expect(response.status).toBe(404);
        });

    });



    describe("Test Change Password.", () => {

        it("Should Change Password.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .patch("/user/change-password")
                .set("Cookie", accessTokenCookie!)
                .send({
                    actualPassword: "123456789",
                    newPassword: "1234567",
                    confirmNewPassword: "1234567"
                });


            expect(response.status).toBe(200);

        });


        it.each([
            {
                testCase: "Should Reject Invalid New Password.",
                actualPassword: "123456789",
                newPassword: "12345",
                confirmNewPassword: "12345"
            },
            {
                testCase: "Should Reject if password is not equal.",
                actualPassword: "123456789",
                newPassword: "123456789",
                confirmNewPassword: "1234567891"
            },
        ])("$testCase", async ({ actualPassword, newPassword, confirmNewPassword }) => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .patch("/user/change-password")
                .set("Cookie", accessTokenCookie!)
                .send({
                    actualPassword,
                    newPassword,
                    confirmNewPassword
                });

            expect(response.status).toBe(400);

        });

        it("Should Reject Empty Body.", async () => {
            const response = await request(app.getHttpServer())
                .post("/user/change-password")
                .send({});

            expect(response.status).toBe(404);
        });

    });


    describe("Test Change Phone Number.", () => {

        it("Should Change Phone Number.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .patch("/user/change-phone-number")
                .set("Cookie", accessTokenCookie!)
                .send({
                    newPhoneNumber: "71973525388"
                });

            expect(response.status).toBe(200);
        });

        it("Should Reject Phone Number.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .patch("/user/change-phone-number")
                .set("Cookie", accessTokenCookie!)
                .send({
                    newPhoneNumber: "719735253881"
                });

            expect(response.status).toBe(400);
        });

        it("Should Reject Empty Body.", async () => {
            const response = await request(app.getHttpServer())
                .post("/user/change-phone-number")
                .send({});

            expect(response.status).toBe(404);
        });
    });


    describe("Test Get User.", () => {

        it("Should Get User Data.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .get("/user/get-user")
                .set("Cookie", accessTokenCookie!);


            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                email: user.email,
                name: user.name,
                cpf: user.cpf,
                phoneNumber: user.phoneNumber,
                createdAt: expect.any(String),
                updatedAt: expect.any(String)
            });
            expect(new Date(response.body.createdAt).getTime()).not.toBeNaN();
            expect(new Date(response.body.updatedAt).getTime()).not.toBeNaN();
        });

        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .get("/user/get-user")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(401);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .get("/user/get-user");

            expect(response.status).toBe(401);
        });
    });


    describe("Test Delete User.", () => {

        it("Should Delete User.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .delete("/user/delete-user")
                .set("Cookie", accessTokenCookie!);


            expect(response.status).toBe(200);

            const loginAfterDelete = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(loginAfterDelete.status).toBe(400);
        });

        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .delete("/user/delete-user")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(401);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .delete("/user/delete-user");

            expect(response.status).toBe(401);
        });
    });


    describe("Test Request Email Change.", () => {

        it("Should Send Code to Change Email", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .post("/user/request-email")
                .set("Cookie", accessTokenCookie!)
                .send({
                    newEmail: "john@gmail.com"
                });

            expect(response.status).toBe(200);
        });

        it("Should Reject Email.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .post("/user/request-email")
                .set("Cookie", accessTokenCookie!)
                .send({
                    newEmail: "johngmail.com"
                });


            expect(response.status).toBe(400);
        });


        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .delete("/user/request-email")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(404);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .delete("/user/request-email");

            expect(response.status).toBe(404);
        });


        it("Should Reject body empty.", async () => {
            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .post("/user/request-email")
                .set("Cookie", accessTokenCookie!);


            expect(response.status).toBe(400);
        });
    });

    describe("Test Confirm Change Email.", () => {

        it("Should Confirm code and Change Email.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const newEmail = `john-${Date.now()}@gmail.com`;;

            const requestEmail = await request(app.getHttpServer())
                .post("/user/request-email")
                .set("Cookie", accessTokenCookie!)
                .send({ newEmail });


            expect(requestEmail.status).toBe(200);


            const code = await getRecoveryCodeFromMailpit(newEmail);

            const response = await request(app.getHttpServer())
                .patch("/user/confirm-email")
                .set("Cookie", accessTokenCookie!)
                .send({
                    code: code
                });


            expect(response.status).toBe(200);

            await new Promise(resolve => setTimeout(resolve, 100));

            const userWithNewName = await request(app.getHttpServer())
                .get("/user/get-user")
                .set("Cookie", accessTokenCookie!);

            expect(userWithNewName.status).toBe(200);
            expect(userWithNewName.body).toHaveProperty("email");
            expect(userWithNewName.body.email).toBe(newEmail);
        });


        it("Should Reject an Invalid Code.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const newEmail = `john-${Date.now()}@gmail.com`;;

            const requestEmail = await request(app.getHttpServer())
                .post("/user/request-email")
                .set("Cookie", accessTokenCookie!)
                .send({ newEmail: newEmail });


            expect(requestEmail.status).toBe(200);


            const code = await getRecoveryCodeFromMailpit(newEmail);

            const invalidCode = `${code}123`;

            const response = await request(app.getHttpServer())
                .patch("/user/confirm-email")
                .set("Cookie", accessTokenCookie!)
                .send({
                    code: invalidCode
                });


            expect(response.status).toBe(400);


            const userWithNewName = await request(app.getHttpServer())
                .get("/user/get-user")
                .set("Cookie", accessTokenCookie!);

            expect(userWithNewName.status).toBe(200);
            expect(userWithNewName.body.email).toEqual(user.email);
        });


        it("Should Reject Empty Body.", async () => {

            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            expect(responseLogin.status).toBe(200);

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const newEmail = `john-${Date.now()}@gmail.com`;;

            const requestEmail = await request(app.getHttpServer())
                .post("/user/request-email")
                .set("Cookie", accessTokenCookie!)
                .send({ newEmail: newEmail });


            expect(requestEmail.status).toBe(200);


            const response = await request(app.getHttpServer())
                .patch("/user/confirm-email")
                .set("Cookie", accessTokenCookie!);


            expect(response.status).toBe(400);
        });


        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .get("/user/confirm-email")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(404);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .get("/user/confirm-email");

            expect(response.status).toBe(404);
        });

    });
});


