import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RedisPasswordCache } from "./redis-password.service.js";
import { createClient, type RedisClientType } from "redis";
import { ConfigService } from "@nestjs/config";


describe("Test service Redis Cache password.", () => {

    let redis: RedisClientType;
    let redisPasswordCache: RedisPasswordCache;

    beforeAll(async () => {
        redis = createClient({
            url: process.env.REDIS_URL
        });

        redis.on("error", (error) => {
            console.error("Redis Client Error:", error);
        });

        await redis.connect();

        const configService = new ConfigService({
            PASSWORD_RECOVERY_TTL: "2",
        });

        redisPasswordCache = new RedisPasswordCache(redis, configService);
    });

    afterAll(async () => {
        if (redis?.isOpen) {
            await redis.quit();
        }
    });


    it("Should save data in cache.", async () => {

        await redisPasswordCache.save("123456", "john@gmail.com");

        const payload = await redis.get("forgot-password:123456");

        expect(payload).not.toBeNull();

        expect(JSON.parse(payload!)).toEqual({
            email: "john@gmail.com"
        });

    });

    it("Should Consume Code in Cache.", async () => {

        await redisPasswordCache.save("123456", "john@gmail.com");

        const payload = await redisPasswordCache.consumeCode("123456");

        expect(payload).not.toBeNull();
        expect(payload).toEqual({ email: "john@gmail.com" });

        const cacheData = await redis.get("forgot-password:123456");

        expect(cacheData).toBeNull();

    });

    it("Should Consume Code in Cache and input wrong code.", async () => {

        await redisPasswordCache.save("123456", "john@gmail.com");

        const payload = await redisPasswordCache.consumeCode("456779");

        expect(payload).toBeNull();

        const cacheData = await redis.get("forgot-password:123456");

        expect(cacheData).not.toBeNull();
    });

    it("Should Consume Code in Cache and code expired.", async () => {

        await redisPasswordCache.save("123456", "john@gmail.com");

        await new Promise(resolve => setTimeout(resolve, 2200));

        const payload = await redisPasswordCache.consumeCode("123456");

        expect(payload).toBeNull();

        const cacheData = await redis.get("forgot-password:123456");

        expect(cacheData).toBeNull();
    });
});