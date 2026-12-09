import { describe, it, vi, type Mocked, expect, beforeEach } from "vitest";
import { IUserRepository } from "../../../domain/repositories/user.repository.js";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { UpdateDriverLicenseCategoryUseCase } from "./update-driver-license-category.use-case.js";
import { User } from "../../../domain/entities/user.entity.js";
import { DriverLicense } from "../../../domain/value-objects/drive-license.value-objects.js";
import { UserId } from "../../../domain/value-objects/id-create.value-objects.js";
import { DriveLicenseCategory } from "../../../domain/enums/driver-license-category.enum.js";

describe("Test UPDATE category in Driver License.", () => {

    type UserRepositoryMock = Mocked<IUserRepository>;
    type TokenServiceMock = Mocked<ITokenService>;

    let userRepositoryMock: UserRepositoryMock;
    let tokenServiceMock: TokenServiceMock;
    let updateDriverLicenseCategoryUseCase: UpdateDriverLicenseCategoryUseCase;
    let user: User;
    let userWithDriverLicense: User;

    const input = {
        category: "AE" as DriveLicenseCategory
    };

    const recreateUser = () => User.restore({
        id: "123-abc",
        email: "teste@gmail.com",
        name: "John",
        cpf: "54587419516",
        phoneNumber: "11987654321",
        isContractAccepted: true,
        password: "teste-123-hash",
        createdAt: new Date(),
        updatedAt: new Date(),
        driverLicense: null
    });

    const recreateUserWithDriverLicense = () => User.restore({
        id: "123-abc",
        email: "teste@gmail.com",
        name: "John",
        cpf: "54587419516",
        phoneNumber: "11987654321",
        isContractAccepted: true,
        password: "teste-123-hash",
        createdAt: new Date(),
        updatedAt: new Date(),
        driverLicense: DriverLicense.restore({
            userId: new UserId("123-abc"),
            registration: "98765432100",
            category: DriveLicenseCategory.AB,
            firstLicenseDate: new Date("2015-05-10T12:00:00"),
            expirationDate: new Date("2028-05-10T12:00:00")
        })
    });


    beforeEach(() => {
        userRepositoryMock = {
            create: vi.fn(),
            existEmail: vi.fn(),
            findByEmail: vi.fn(),
            findById: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
            findByIdWithDriverLicense: vi.fn(),
            deleteDriverLicense: vi.fn(),
        };

        tokenServiceMock = {
            generate: vi.fn(),
            verify: vi.fn()
        };

        user = recreateUser();

        userWithDriverLicense = recreateUserWithDriverLicense();

        updateDriverLicenseCategoryUseCase = new UpdateDriverLicenseCategoryUseCase(tokenServiceMock, userRepositoryMock);
    });


    it("Should UPDATE category in Drive License.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "123-abc",
            email: "paulo@gmail.com"
        });

        vi.mocked(userRepositoryMock.findByIdWithDriverLicense).mockResolvedValue(userWithDriverLicense);

        await updateDriverLicenseCategoryUseCase.execute("123-asd-vadads", input);

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("123-asd-vadads");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledWith("123-abc");
        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledTimes(1);

        expect(userWithDriverLicense.driverLicense?.category).toEqual(input.category);

        expect(userRepositoryMock.update).toHaveBeenCalledWith(userWithDriverLicense);
        expect(userRepositoryMock.update).toHaveBeenCalledTimes(1);

    });

    it("Should throw error if token expired or bad formatted.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(updateDriverLicenseCategoryUseCase.execute("123-asd-vadads", input))
            .rejects
            .toThrow("Ocorreu um erro, tente novamente.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("123-asd-vadads");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.findByIdWithDriverLicense).not.toHaveBeenCalled();

        expect(userRepositoryMock.update).not.toHaveBeenCalled();

    });


    it("Should throw error if not find user.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "123-abc",
            email: "paulo@gmail.com"
        });

        vi.mocked(userRepositoryMock.findByIdWithDriverLicense).mockResolvedValue(null);


        await expect(updateDriverLicenseCategoryUseCase.execute("123-asd-vadads", input))
            .rejects
            .toThrow("Usuário não encontrado.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("123-asd-vadads");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledWith("123-abc");
        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.update).not.toHaveBeenCalled();
    });

    it("Should throw error if driver license is null.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "123-abc",
            email: "paulo@gmail.com"
        });

        vi.mocked(userRepositoryMock.findByIdWithDriverLicense).mockResolvedValue(user);


        await expect(updateDriverLicenseCategoryUseCase.execute("123-asd-vadads", input))
            .rejects
            .toThrow("O usuário não possui uma CNH cadastrada.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("123-asd-vadads");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledWith("123-abc");
        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.update).not.toHaveBeenCalled();
    });

    it("Should throw error if driver license is undefined.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "123-abc",
            email: "paulo@gmail.com"
        });

        const recreateUserWithoutLoadedDriverLicense = User.restore({
            id: "123-abc",
            email: "teste@gmail.com",
            name: "John",
            cpf: "54587419516",
            phoneNumber: "11987654321",
            isContractAccepted: true,
            password: "teste-123-hash",
            createdAt: new Date(),
            updatedAt: new Date(),
            driverLicense: undefined
        });

        vi.mocked(userRepositoryMock.findByIdWithDriverLicense).mockResolvedValue(recreateUserWithoutLoadedDriverLicense);


        await expect(updateDriverLicenseCategoryUseCase.execute("123-asd-vadads", input))
            .rejects
            .toThrow("A CNH precisa ser carregada para realizar esta operação.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("123-asd-vadads");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledWith("123-abc");
        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.update).not.toHaveBeenCalled();

    });

    it("Should throw an error if the new category is equal to the current category.", async () => {

        const inputSameCategory = {
            category: "AB" as DriveLicenseCategory
        };

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            userID: "123-abc",
            email: "paulo@gmail.com"

        });

        vi.mocked(userRepositoryMock.findByIdWithDriverLicense).mockResolvedValue(userWithDriverLicense);

        await expect(updateDriverLicenseCategoryUseCase.execute("123-asd-vadads", inputSameCategory))
            .rejects
            .toThrow("A nova categoria não pode ser a mesma da anterior.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("123-asd-vadads");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledWith("123-abc");
        expect(userRepositoryMock.findByIdWithDriverLicense).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.update).not.toHaveBeenCalled();
    });
});