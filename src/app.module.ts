
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService, DataLoaderUsers } from './app.service';

import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { MailerModule } from '@nestjs-modules/mailer';

import typeorm from './config/typeorm';

/* ===== ENTITIES ===== */

import { User } from './entities/users.entity';
import { Credential } from './entities/credential.entity';

/* ===== MODULES ===== */

import { AuthModule } from './auth/auth.module';
import { UserModule } from './users/users.module';
import { CredentialModule } from './credentials/credential.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { CartModule } from './cart/cart.module';
import { CartDetailModule } from './cart-details/cartDetail.module';
import { DeliveryModule } from './delivery/delivery.module';
import { OrderModule } from './order/order.module';
import { OrderDetailModule } from './order-details/orderdetail.module';
import { PaymentModule } from './payments/payment.module';
import { SubscriptionModule } from './subscriptions/subscription.module';
import { PlanModule } from './plans/plan.module';
import { WorkoutModule } from './workout/workout.module';
import { ProgressModule } from './progress/progress.module';
import { ConsultationModule } from './consultation/consultation.module';
import { ProfessionalModule } from './professional/professional.module';
import { SupportModule } from './support/support.module';
import { NutritionModule } from './nutrition/nutrition.module';

@Module({
  imports: [
    /* ===== GLOBAL CONFIGURATION ===== */

    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env.development',
      load: [typeorm],
    }),

    /* ===== EMAIL SERVICE ===== */

    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const smtpUser =
          config.getOrThrow<string>('SMTP_USER');

        const smtpPassword =
          config.getOrThrow<string>('SMTP_PASSWORD');

        return {
          transport: {
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
              user: smtpUser,
              pass: smtpPassword,
            },
          },
          defaults: {
            from: `"Bienestar Online" <${smtpUser}>`,
          },
        };
      },
    }),

    /* ===== SCHEDULED TASKS ===== */

    ScheduleModule.forRoot(),

    /* ===== DATABASE CONFIGURATION ===== */

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (
        config: ConfigService,
      ): TypeOrmModuleOptions => {
        return config.getOrThrow<TypeOrmModuleOptions>(
          'typeorm',
        );
      },
    }),

    /* ===== JWT AUTHENTICATION ===== */

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      global: true,
      useFactory: (config: ConfigService) => {
        const secret =
          config.getOrThrow<string>('JWT_SECRET');

        return {
          secret,
          signOptions: {
            expiresIn: '1h',
          },
        };
      },
    }),

    /* ===== GLOBAL ENTITIES ===== */

    TypeOrmModule.forFeature([User, Credential]),

    /* ===== DOMAIN MODULES ===== */

    AuthModule,
    UserModule,
    CredentialModule,
    ProductsModule,
    CategoriesModule,
    CartModule,
    CartDetailModule,
    DeliveryModule,
    OrderModule,
    OrderDetailModule,
    PaymentModule,
    SubscriptionModule,
    PlanModule,
    NutritionModule,
    WorkoutModule,
    ProgressModule,
    ConsultationModule,
    ProfessionalModule,
    SupportModule,
  ],

  controllers: [AppController],
  providers: [AppService, DataLoaderUsers],
})
export class AppModule {}
