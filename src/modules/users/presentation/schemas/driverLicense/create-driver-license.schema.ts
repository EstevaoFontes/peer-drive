import * as z from "zod";
import { DriveLicenseCategory } from "../../../domain/enums/driver-license-category.enum.js";

export const createDriverLicenseSchema = z.object({
    registration: z.string({
        error: "Registro da habilitação inválido."
    }).length(11, {
        error: "O registro da habilitação deve conter exatamente 11 caracteres."
    }),
    category: z.enum(DriveLicenseCategory, {
        error: "A categoria é inválida."
    }),
    firstLicenseDate: z.coerce.date({
        error: "A data da primeira habilitação CNH é inválida."
    }),
    expirationDate: z.coerce.date({
        error: "A data de expiração da habilitação é inválida."
    })
}).refine(
    (data) => data.expirationDate >= data.firstLicenseDate,
    {
        error: "A data de expiração não pode ser anterior à data da primeira habilitação.",
        path: ["expirationDate"]
    }
);