import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Ctx, Hears, On, Update } from 'nestjs-telegraf';
import { LessonService } from 'src/modules/lesson/lesson.service';
import { MaterialService } from 'src/modules/material/material.service';
import { UserService } from 'src/modules/user/user.service';
import { Context } from 'telegraf';
import {
  InlineKeyboardMarkup,
  Message,
} from 'telegraf/typings/core/types/typegram';

@Update()
@Injectable()
export class BotCommand {
  constructor(
    private readonly lessonService: LessonService,
    private readonly materialService: MaterialService,
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {}

  @Hears('🇰🇷 Koreyaga yo‘l')
  async WayToKorea(@Ctx() ctx: Context) {
    await ctx.reply('Kitob tez orada botga yuklanadi!');
  }
  @Hears('🧮 Visa kalkulyator')
  async VisaCalculator(@Ctx() ctx: Context) {
    await ctx.reply(
      "Visa kalkulyator ustida ish olib boryapmiz.\n\n Tez kunda e'tiboringizga havola etamiz!",
    );
  }
  @Hears('📚 Darslar')
  async Lessons(@Ctx() ctx: Context) {
    try {
      const tg_id = ctx.from?.id;
      if (!tg_id) {
        return;
      }

      const user = await this.userService.getUser(tg_id.toString());
      if (!user) {
        await ctx.reply(
          "❌ Botdan foydalanish uchun avval ro'yxatdan o'ting.\n\n/start buyrug'ini yuboring.",
        );
        return;
      }
      const lessons = await this.lessonService.findAll();

      if (!lessons || !lessons.length) {
        await ctx.reply('📭 Hozircha darslar mavjud emas.');
        return;
      }

      const inlineKeyboard = lessons.map((lesson, index) => [
        {
          text: `${index + 1}-dars: ${lesson.title}`,
          callback_data: `lesson_${lesson.id}`,
        },
      ]);

      inlineKeyboard.push([
        { text: '📂 Materiallar', callback_data: 'materials' },
      ]);

      const markup: InlineKeyboardMarkup = { inline_keyboard: inlineKeyboard };

      await ctx.reply('📚 Quyidagi darslardan birini tanlang:', {
        reply_markup: markup,
      });
    } catch (error) {
      console.error('Darslar yuklashda xatolik:', error);
      await ctx.reply(
        "❌ Darslarni yuklashda xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.",
      );
    }
  }

  @On('video')
  async addVideo(@Ctx() ctx: Context) {
    try {
      const ADMIN_ID = this.configService.get('BOT_ADMIN');

      if (ctx.chat?.id.toString() !== ADMIN_ID) {
        console.log(ADMIN_ID, ctx.chat?.id);

        return;
      }

      if (!ctx.message || !('video' in ctx.message)) {
        return;
      }

      const message = ctx.message as Message.VideoMessage;

      if (!message.video) {
        await ctx.reply('❌ Video topilmadi.');
        return;
      }

      const video = message.video;
      const caption = message.caption;

      if (!caption) {
        return ctx.reply(
          '❌ Iltimos, dars priority raqamini caption sifatida yuboring.',
        );
      }

      const priority = parseInt(caption, 10);
      if (isNaN(priority) || priority < 1) {
        return ctx.reply("❌ Priority raqami noto'g'ri. Musbat son kiriting.");
      }

      const lesson = await this.lessonService.findByPriority(priority);
      if (!lesson) {
        return ctx.reply(`❌ Priority ${priority} bo'lgan dars topilmadi.`);
      }

      await this.lessonService.updateVideoFileId(lesson.id, video.file_id);

      await ctx.reply(`✅ Video "${lesson.title}" darsiga saqlandi.`);
    } catch (error) {
      console.error("Video qo'shishda xatolik:", error);
      await ctx.reply('❌ Video saqlashda xatolik yuz berdi.');
    }
  }

  @On('document')
  async addDocument(@Ctx() ctx: Context) {
    try {
      const ADMIN_ID = this.configService.get<number>('BOT_ADMIN');

      if (ctx.chat?.id.toString() !== ADMIN_ID) {
        return;
      }

      if (!ctx.message || !('document' in ctx.message)) {
        return;
      }

      const message = ctx.message as Message.DocumentMessage;

      if (!message.document) {
        await ctx.reply('❌ Hujjat topilmadi.');
        return;
      }

      const document = message.document.file_id;
      const fileName = message.document.file_name || 'Fayl';

      const save = await this.materialService.create({
        file: document,
        title: fileName,
      });

      if (!save) {
        await ctx.reply("❌ Faylni yuklab bo'lmadi.");
        return;
      }

      await ctx.reply(`✅ ${fileName} saqlandi!`);
    } catch (error) {
      console.error("Hujjat qo'shishda xatolik:", error);
      await ctx.reply('❌ Faylni saqlashda xatolik yuz berdi.');
    }
  }
}
