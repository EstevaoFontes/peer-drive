
import { INestApplication } from "@nestjs/common";
import request from "supertest";

function generateCpf(): string {
    const base = String(
        Math.floor(100_000_000 + Math.random() * 900_000_000)
    );

    const digits = base.split("").map(Number);

    const calculateDigit = (numbers: number[], weight: number) => {
        const sum = numbers.reduce(
            (total, digit, index) => total + digit * (weight - index),
            0
        );

        const remainder = sum % 11;

        return remainder < 2 ? 0 : 11 - remainder;
    };

    const firstDigit = calculateDigit(digits, 10);
    const secondDigit = calculateDigit([...digits, firstDigit], 11);

    return `${base}${firstDigit}${secondDigit}`;
}

export async function createTestUser(app: INestApplication) {
    const password = "123456789";
    const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const user = {
        name: "Pedro",
        email: `pedro-${uniqueId}@gmail.com`,
        cpf: generateCpf(),
        phoneNumber: "11987654321",
        isContractAccepted: true,
        password,
        confirmPassword: password,
    };

    const response = await request(app.getHttpServer())
        .post("/user/create")
        .send(user);

    expect(response.status).toBe(201);

    return {
        ...user,
        id: response.body.id,
    };
}
