import { describe, it, vi, expect, type Mocked, beforeEach } from "vitest";
import { IUserRepository } from "../../../domain/repositories/user.repository.js";
import { ITokenService } from "../../../../core/services/token-service.interface.js";
import { DeleteDriverLicenseUseCase } from "./delete-driver-license.use-case.js";


describe("Test Delete Driver License Use Case", () => {

    type UserRepositoryMock = Mocked<IUserRepository>;
    type TokenServiceMock = Mocked<ITokenService>;

    let userRepositoryMock: UserRepositoryMock;
    let tokenServiceMock: TokenServiceMock;
    let deleteDriverLicenseMock: DeleteDriverLicenseUseCase;

    beforeEach(() => {

        userRepositoryMock = {
            create: vi.fn(),
            delete: vi.fn(),
            deleteDriverLicense: vi.fn(),
            existEmail: vi.fn(),
            findByEmail: vi.fn(),
            findById: vi.fn(),
            findByIdWithDriverLicense: vi.fn(),
            update: vi.fn(),
        };

        tokenServiceMock = {
            generate: vi.fn(),
            verify: vi.fn()
        };

        deleteDriverLicenseMock = new DeleteDriverLicenseUseCase(userRepositoryMock, tokenServiceMock);
    });


    it("Should Delete only Driver License.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            email: "john@gmail.com",
            userID: "user-id123-741"
        });

        vi.mocked(userRepositoryMock.deleteDriverLicense).mockResolvedValue(true);

        await deleteDriverLicenseMock.execute("token-test-delete-driver-license");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-test-delete-driver-license");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.deleteDriverLicense).toHaveBeenCalledWith("user-id123-741");
        expect(userRepositoryMock.deleteDriverLicense).toHaveBeenCalledTimes(1);

    });

    it("Should Reject Token.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue(null);

        await expect(deleteDriverLicenseMock.execute("token-test-delete-driver-license")).rejects.toThrow("Invalid or expired access token.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-test-delete-driver-license");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.deleteDriverLicense).not.toHaveBeenCalled();
    });

    it("Should Not Find User or Not Find Driver License.", async () => {

        vi.mocked(tokenServiceMock.verify).mockResolvedValue({
            email: "john@gmail.com",
            userID: "user-id123-741"
        });

        vi.mocked(userRepositoryMock.deleteDriverLicense).mockResolvedValue(false);

        await expect(deleteDriverLicenseMock.execute("token-test-delete-driver-license")).rejects.toThrow("Driver's license not found.");

        expect(tokenServiceMock.verify).toHaveBeenCalledWith("token-test-delete-driver-license");
        expect(tokenServiceMock.verify).toHaveBeenCalledTimes(1);

        expect(userRepositoryMock.deleteDriverLicense).toHaveBeenCalledWith("user-id123-741");
        expect(userRepositoryMock.deleteDriverLicense).toHaveBeenCalledTimes(1);
    });

});