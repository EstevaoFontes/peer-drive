import { IPasswordCacheService } from "../../../services/password-change-cache-service.interface.js";
import { type RedisClientType } from "redis";
import { REDIS_CLIENT } from "../../cache/redis.constants.js";
import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class RedisPasswordCache implements IPasswordCacheService {
    constructor(
        @Inject(REDIS_CLIENT)
        private readonly redis: RedisClientType,

        private readonly configService: ConfigService,
    ) { }

    async save(code: string, email: string): Promise<void> {

        const ttl = Number(
            this.configService.get<string>("PASSWORD_RECOVERY_TTL"),
        );

        if (!Number.isInteger(ttl) || ttl <= 0) {
            throw new Error("Invalid PASSWORD_RECOVERY_TTL configuration.");
        }

        await this.redis.set(`forgot-password:${code}`,
            JSON.stringify({ email: email }),
            {
                EX: ttl
            }
        );
    }


    async consumeCode(code: string): Promise<{ email: string; } | null> {

        const payload = await this.redis.getDel(`forgot-password:${code}`);

        if (payload === null) {
            return null;
        }

        return JSON.parse(payload);

    }
}   