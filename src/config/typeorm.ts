
import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs(
  'typeorm',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    entities: [__dirname + '/../**/*.entity{.ts,.js}'],

    // Enable automatic schema synchronization only in development.
    synchronize: process.env.NODE_ENV === 'development',

    // Keep SQL query logging disabled to protect sensitive data.
    logging: false,
  }),
);
