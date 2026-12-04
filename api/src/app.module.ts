import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { PlatformController } from './platform.controller.js';
import { PrismaService } from './prisma.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'development-only-change-me',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AppController, AuthController, PlatformController],
  providers: [AppService, PrismaService, AuthGuard],
})
export class AppModule {}
