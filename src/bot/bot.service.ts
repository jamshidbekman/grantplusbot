import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf } from 'telegraf';

@Injectable()
export class BotService implements OnModuleInit, OnModuleDestroy {
  constructor(
    @InjectBot() private readonly bot: Telegraf,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    const adminId = this.config.get<string>('BOT_ADMIN');
    if (adminId) {
      try {
        await this.bot.telegram.sendMessage(adminId, '✅ Bot ishga tushdi!');
      } catch (err) {
        console.error('Admin ID noto‘g‘ri yoki xabar yuborilmadi:', err);
      }
    }
  }

  async onModuleDestroy() {
    const adminId = this.config.get<string>('BOT_ADMIN');
    if (adminId) {
      try {
        await this.bot.telegram.sendMessage(adminId, '⏸ Bot to‘xtadi!');
      } catch (err) {
        console.error('Admin ID noto‘g‘ri yoki xabar yuborilmadi:', err);
      }
    }

    await this.bot.stop('SIGTERM');
  }
}
