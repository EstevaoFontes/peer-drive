import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { UserModule } from "./modules/users/user.module.js";


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UserModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
