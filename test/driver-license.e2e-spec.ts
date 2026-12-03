import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";
import { createTestUser } from "./helpers/create-user.helper.js";
import { sequelize } from "../src/modules/core/infrastructure/database/sequelize.js";
import cookieParser from "cookie-parser";



// it("Should Reject Empty Body.", async () => {
//             const response = await request(app.getHttpServer())
//                 .post("/user/create")
//                 .send({});

//             expect(response.status).toBe(400);
//         });


// it("Should Reject Invalid Access Token.", async () => {
//     const response = await request(app.getHttpServer())
//         .get("/user/get-user")
//         .set("Cookie", "access_token=invalid_token");

//     expect(response.status).toBe(401);
// });


// it("Should Reject Without Access Token.", async () => {
//     const response = await request(app.getHttpServer())
//         .get("/user/get-user");

//     expect(response.status).toBe(401);
// });


describe("Driver License Controller (e2e)", () => {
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


    describe("Create Driver License (e2e).", () => {


        it("Should Create Driver License.", async () => {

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
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: new Date("2030-03-10")
                });


            expect(response.status).toBe(201);
        });


        it.each([
            {
                testCase: "Should Reject an invalid Registration",
                registration: "123456",
                category: "AB",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: new Date("2032-03-10"),
            },

            {
                testCase: "Should Reject an invalid Category",
                registration: "12345678911",
                category: "AA",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: new Date("2032-03-10"),
            },

            {
                testCase: "Should Reject an invalid First License Date",
                registration: "12345678911",
                category: "AB",
                firstLicenseDate: "data-invalida",
                expirationDate: new Date("2032-03-10"),
            },

            {
                testCase: "Should Reject an invalid Expiration Date",
                registration: "12345678911",
                category: "AB",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: "data-invalida",
            },

            {
                testCase: "Should Reject if Expiration Date has less than First License Date",
                registration: "12345678911",
                category: "AB",
                firstLicenseDate: new Date("2020-03-10"),
                expirationDate: new Date("2019-03-10"),
            },
        ])("$testCase", async ({ registration, category, firstLicenseDate, expirationDate }) => {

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
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration,
                    category,
                    firstLicenseDate,
                    expirationDate
                });


            expect(response.status).toBe(400);

        });

        it("Should Reject Empty Body.", async () => {
            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const response = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({});

            expect(response.status).toBe(400);
        });


        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(400);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license");

            expect(response.status).toBe(401);
        });

    });


    describe("Get data Driver Lincese (e2e)", () => {

        it("Should Get Data Driver License", async () => {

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


            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: new Date("2030-03-10")
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .get("/driver-license/get-driver-license")
                .set("Cookie", accessTokenCookie!);


            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                registration: "12345678912",
                category: "AB",
                firstLicenseDate: "2020-03-10T00:00:00.000Z",
                expirationDate: "2030-03-10T00:00:00.000Z"
            });
        });

        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .get("/driver-license/get-driver-license")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(401);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .get("/driver-license/get-driver-license");

            expect(response.status).toBe(401);
        });
    });


    describe("Renew Driver License (e2e).", () => {

        it("Should Renew Driver License.", async () => {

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

            const expirationDate = new Date();
            expirationDate.setHours(0, 0, 0, 0);
            expirationDate.setDate(expirationDate.getDate() + 3);


            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: expirationDate
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .patch("/driver-license/renew-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    expirationDate: new Date("2033-03-10")
                });


            expect(response.status).toBe(200);


            const getDriverLicense = await request(app.getHttpServer())
                .get("/driver-license/get-driver-license")
                .set("Cookie", accessTokenCookie!);


            expect(getDriverLicense.status).toBe(200);
            expect(getDriverLicense.body).toEqual({
                registration: "12345678912",
                category: "AB",
                firstLicenseDate: "2020-03-10T00:00:00.000Z",
                expirationDate: "2033-03-10T00:00:00.000Z"
            });

        });

        it("Should Reject Invalid Expiration Date,", async () => {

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

            const expirationDate = new Date();
            expirationDate.setHours(0, 0, 0, 0);
            expirationDate.setDate(expirationDate.getDate() + 3);


            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: expirationDate
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .patch("/driver-license/renew-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    expirationDate: "data-invalida"
                });


            expect(response.status).toBe(400);

        });


        it("Should Reject Empty Body.", async () => {
            const user = await createTestUser(app);

            const responseLogin = await request(app.getHttpServer())
                .post("/auth/login")
                .send({
                    email: user.email,
                    password: user.password,
                });

            const cookies = responseLogin.headers["set-cookie"] as unknown as string[];

            const accessTokenCookie = cookies
                .find(cookie => cookie.startsWith("access_token="))
                ?.split(";")[0];

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 3);

            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: expirationDate
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .patch("/driver-license/renew-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({});


            expect(response.status).toBe(400);
        });


        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .patch("/driver-license/renew-driver-license")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(400);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .patch("/driver-license/renew-driver-license");

            expect(response.status).toBe(401);
        });
    });


    describe("Update Category Driver License (e2e).", () => {

        it("Should Update Category Dricer License.", async () => {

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

            const expirationDate = new Date();
            expirationDate.setHours(0, 0, 0, 0);
            expirationDate.setDate(expirationDate.getDate() + 3);


            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: expirationDate
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .patch("/driver-license/update-category-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    category: "AE"
                });


            expect(response.status).toBe(200);


            const getDriverLicense = await request(app.getHttpServer())
                .get("/driver-license/get-driver-license")
                .set("Cookie", accessTokenCookie!);


            expect(getDriverLicense.status).toBe(200);
            expect(getDriverLicense.body).toEqual({
                registration: "12345678912",
                category: "AE",
                firstLicenseDate: "2020-03-10T00:00:00.000Z",
                expirationDate: expirationDate.toISOString()
            });
        });


        it("Should Reject an Invalid Driver License Category.", async () => {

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

            const expirationDate = new Date();
            expirationDate.setHours(0, 0, 0, 0);
            expirationDate.setDate(expirationDate.getDate() + 3);


            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: expirationDate
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .patch("/driver-license/update-category-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    category: "AF"
                });


            expect(response.status).toBe(400);

        });


        it("Should Reject an Empty Body.", async () => {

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

            const expirationDate = new Date();
            expirationDate.setHours(0, 0, 0, 0);
            expirationDate.setDate(expirationDate.getDate() + 3);


            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: expirationDate
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .patch("/driver-license/update-category-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({});


            expect(response.status).toBe(400);

        });


        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .patch("/driver-license/update-category-driver-license")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(400);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .patch("/driver-license/update-category-driver-license");

            expect(response.status).toBe(401);
        });
    });

    describe("Delete Driver License (e2e).", () => {


        it("Should Delete Driver License.", async () => {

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

            const expirationDate = new Date();
            expirationDate.setHours(0, 0, 0, 0);
            expirationDate.setDate(expirationDate.getDate() + 3);


            const createDriverLicense = await request(app.getHttpServer())
                .post("/driver-license/create-driver-license")
                .set("Cookie", accessTokenCookie!)
                .send({
                    registration: "12345678912",
                    category: "AB",
                    firstLicenseDate: new Date("2020-03-10"),
                    expirationDate: expirationDate
                });


            expect(createDriverLicense.status).toBe(201);

            const response = await request(app.getHttpServer())
                .delete("/driver-license/delete-driver-license")
                .set("Cookie", accessTokenCookie!);


            expect(response.status).toBe(200);


            const getDriverLicense = await request(app.getHttpServer())
                .get("/driver-license/get-driver-license")
                .set("Cookie", accessTokenCookie!);


            expect(getDriverLicense.status).toBe(404);


        });


        it("Should Reject Invalid Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .delete("/driver-license/delete-driver-license")
                .set("Cookie", "access_token=invalid_token");

            expect(response.status).toBe(401);
        });


        it("Should Reject Without Access Token.", async () => {
            const response = await request(app.getHttpServer())
                .delete("/driver-license/delete-driver-license");

            expect(response.status).toBe(401);
        });
    });
});