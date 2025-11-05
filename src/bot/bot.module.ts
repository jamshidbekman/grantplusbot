import { Module } from '@nestjs/common';
import { TelegrafModule } from 'nestjs-telegraf';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as LocalSession from 'telegraf-session-local';
import { UserModule } from 'src/modules/user/user.module';
import { BotUpdate } from './bot.update';
import { BotCommand } from './bot.command';
import { BotService } from './bot.service';
import { LessonModule } from 'src/modules/lesson/lesson.module';
import { MaterialModule } from 'src/modules/material/material.module';

@Module({
  imports: [
    TelegrafModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        token: configService.get('BOT_TOKEN') ?? '',
        middlewares: [
          async (ctx, next) => {
            if (ctx.updateType === 'message') {
              if (ctx.chat?.type !== 'private') {
                return;
              }
            }
            return next();
          },
          new LocalSession({
            database: 'sessions/session_db.json',
          }).middleware(),
        ],
      }),
      inject: [ConfigService],
    }),
    UserModule,
    LessonModule,
    MaterialModule,
  ],
  providers: [BotCommand, BotUpdate, BotService],
})
export class BotModule {}
