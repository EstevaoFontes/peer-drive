
import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("User Controller (e2e)", () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it("Should create a user", async () => {
        const response = await request(app.getHttpServer())
            .post("/user/create")
            .send({
                name: "Pedro",
                email: "pedro@gmail.com",
                cpf: "72587228905",
                phoneNumber: "11973525388",
                isContractAccepted: true,
                password: "123456789",
                confirmPassword: "123456789"
            });

        console.log("STATUS:", response.status);
        console.log("BODY:", response.body);


        expect(response.status).toBe(201);
    });
});
