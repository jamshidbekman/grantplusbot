import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Ctx, InjectBot, On, Start, Update } from 'nestjs-telegraf';
import { UserService } from 'src/modules/user/user.service';
import { Telegraf } from 'telegraf';
import { MainMenu } from './markups/main-menu';
import { Phone_number_keyboard } from './markups/phone';
import { BotContext } from './types/context.type';
import { LessonService } from 'src/modules/lesson/lesson.service';
import { MaterialService } from 'src/modules/material/material.service';

@Update()
@Injectable()
export class BotUpdate {
  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    private readonly lessonService: LessonService,
    private readonly materialService: MaterialService,
    @InjectBot() private readonly bot: Telegraf<BotContext>,
  ) {}

  private readonly CHANNEL = '@grantplus';

  @Start()
  async onStart(@Ctx() ctx: BotContext) {
    try {
      const tg_id = ctx.from?.id;
      if (!tg_id) {
        await ctx.reply("❌ Foydalanuvchi ma'lumotlari topilmadi.");
        return;
      }

      const user = await this.userService.getUser(tg_id.toString());
      const is_subscribed = await this.checkSubscription(tg_id);

      if (user && !is_subscribed) {
        await this.askForSubscription(ctx);
        return;
      }

      if (user) {
        await ctx.reply('🏠 Asosiy menyu:', MainMenu);
        return;
      }

      ctx.session.step = 'waiting_for_first_name';
      await ctx.reply(
        `🟡 Assalomu alaykum 
Bu yerda sizlar Koreyada o'qishingizni boshlash uchun juda ham muhim imkoniyatlarga ega bo'lasiz!

🟡 Bepul Kores tili darslari
🟡 Viza kalkulyator 
🟡 Koreyada oqish-ishlash va boshqa imkoniyatlar haqida bepul qo'llanma!

🕹 Tayyorlagan mahsulotlarimiz sizga manfaatli bo'ladi degan umiddamiz!`,
        {
          reply_markup: { remove_keyboard: true },
        },
      );
      await ctx.reply('👤 Ismingizni kiriting:');
    } catch (error) {
      console.error('Start komandasi xatolik:', error);
      await ctx.reply("❌ Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
    }
  }

  @On('text')
  async handleText(@Ctx() ctx: BotContext) {
    try {
      if (!ctx.message || !('text' in ctx.message)) return;
      const text = ctx.message.text;
      const tg_id = ctx.from?.id;
      if (!tg_id) return;

      // Session mavjudligini tekshirish
      if (!ctx.session) {
        ctx.session = {};
      }

      if (ctx.session.step === 'waiting_for_first_name') {
        if (!text || text.trim().length === 0) {
          await ctx.reply("❌ Iltimos, to'g'ri ism kiriting.");
          return;
        }
        ctx.session.first_name = text.trim();
        ctx.session.step = 'waiting_for_phone_number';
        await ctx.reply(
          `Yaxshi ${text}, \n\n📞 Telefon raqamingizni yuboring:`,
          Phone_number_keyboard,
        );
        return;
      }

      if (ctx.session.step === 'waiting_for_phone_number') {
        const phoneRegex = /^\+998\d{9}$/;
        if (!phoneRegex.test(text)) {
          await ctx.reply(
            "❌ Telefon raqamingiz formati noto'g'ri. Format: +998901234567",
          );
          return;
        }

        ctx.session.phone_number = text;
        await this.askForSubscription(ctx);
      }
    } catch (error) {
      console.error('Text handler xatolik:', error);
      await ctx.reply("❌ Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
    }
  }

  @On('contact')
  async onContact(@Ctx() ctx: BotContext) {
    try {
      if (!ctx.message || !('contact' in ctx.message)) return;

      const phone = ctx.message.contact.phone_number.startsWith('+')
        ? ctx.message.contact.phone_number
        : '+' + ctx.message.contact.phone_number;

      if (!ctx.session) {
        ctx.session = {};
      }

      ctx.session.phone_number = phone;
      await this.askForSubscription(ctx);
    } catch (error) {
      console.error('Contact handler xatolik:', error);
      await ctx.reply("❌ Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
    }
  }

  @On('callback_query')
  async onCallback(@Ctx() ctx: BotContext) {
    try {
      if (!ctx.callbackQuery || !('data' in ctx.callbackQuery)) return;
      const callback_data = ctx.callbackQuery.data;
      const tg_id = ctx.from?.id;
      if (!tg_id) return;

      if (callback_data === 'check_sub') {
        const is_subscribed = await this.checkSubscription(tg_id);
        if (is_subscribed) {
          if (ctx.session?.message) {
            try {
              await ctx.telegram.deleteMessage(tg_id, ctx.session.message);
            } catch (err) {
              console.warn("Xabarni o'chirishda xatolik:", err?.message || err);
            }
          }

          await ctx.reply('✅ Rahmat! Endi botdan foydalanishingiz mumkin.');

          // Session ma'lumotlarini tekshirish
          if (!ctx.session?.first_name || !ctx.session?.phone_number) {
            await ctx.reply(
              "❌ Ma'lumotlar to'liq emas. Iltimos /start buyrug'ini qaytadan yuboring.",
            );
            return;
          }

          await this.userService.create({
            tg_id: tg_id.toString(),
            first_name: ctx.session.first_name,
            phone_number: ctx.session.phone_number,
            username: ctx.from?.username ?? undefined,
          });

          await ctx.reply('🏠 Asosiy menyu:', MainMenu);
          ctx.session = {};
        } else {
          await ctx.reply(
            "🚫 Siz hali kanalga obuna bo'lmagansiz. Iltimos, obuna bo'ling.",
          );
        }
      }

      if (callback_data.startsWith('lesson_')) {
        const lessonId = callback_data.split('lesson_')[1];
        if (!lessonId) {
          await ctx.reply('❌ Dars ID topilmadi.');
          return;
        }

        const lesson = await this.lessonService.findOne(lessonId);

        if (!lesson) {
          await ctx.reply('❌ Bunday dars topilmadi.');
          return;
        }

        if (lesson.video) {
          await ctx.replyWithVideo(lesson.video, {
            protect_content: true,
            caption: `🎓 <b>${lesson.title}</b>\n\n${lesson.description ?? ''}`,
            parse_mode: 'HTML',
          });
        } else {
          await ctx.reply('📹 Bu dars uchun video mavjud emas.');
        }
      }

      if (callback_data === 'materials') {
        const materials = await this.materialService.findAll();

        if (!materials || !materials.length) {
          await ctx.reply('📭 Hozircha materiallar mavjud emas.');
          await ctx.answerCbQuery();

          return;
        }

        for (const material of materials) {
          try {
            await ctx.replyWithDocument(material.file, {
              caption: material.title ? `📂 ${material.title}` : '',
            });
          } catch (err) {
            console.error('Material yuborishda xatolik:', err);
            await ctx.reply(
              `❌ ${material.title || 'Material'} yuborishda xatolik.`,
            );
          }
        }
      }

      await ctx.answerCbQuery();
    } catch (error) {
      console.error('Callback handler xatolik:', error);
      try {
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
      } catch (err) {
        console.error('answerCbQuery xatolik:', err);
      }
    }
  }

  private async checkSubscription(user_id: number): Promise<boolean> {
    try {
      const member = await this.bot.telegram.getChatMember(
        this.CHANNEL,
        user_id,
      );
      return ['member', 'administrator', 'creator'].includes(member.status);
    } catch (err) {
      console.error('checkSubscription xatolik:', err);
      return false;
    }
  }

  private async askForSubscription(ctx: BotContext) {
    try {
      const tg_id = ctx.from?.id;
      if (!tg_id) {
        await ctx.reply("❌ Foydalanuvchi ma'lumotlari topilmadi.");
        return;
      }

      const is_subscribed = await this.checkSubscription(tg_id);
      if (!is_subscribed) {
        const message = await ctx.reply(
          `🔺 Botdan to'liq foydalanishingiz quyidagi kanalga a'zo bo'lishingiz kerak!

🟡 Iltimos a'zo bo'lib, "Tekshirish" tugmasini bosing.`,
          {
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "📢 Kanalga obuna bo'lish",
                    url: `https://t.me/${this.CHANNEL.replace('@', '')}`,
                  },
                ],
                [{ text: '✅ Tekshirish', callback_data: 'check_sub' }],
              ],
            },
          },
        );

        if (!ctx.session) {
          ctx.session = {};
        }
        ctx.session.message = message.message_id;
        ctx.session.step = 'waiting_for_channel_subscription';
        return;
      }

      // Agar obuna bo'lgan bo'lsa
      if (!ctx.session?.first_name || !ctx.session?.phone_number) {
        await ctx.reply(
          "❌ Ma'lumotlar to'liq emas. Iltimos /start buyrug'ini qaytadan yuboring.",
        );
        return;
      }

      await this.userService.create({
        tg_id: tg_id.toString(),
        first_name: ctx.session.first_name,
        phone_number: ctx.session.phone_number,
        username: ctx.from?.username ?? undefined,
      });

      await ctx.reply('🏠 Asosiy menyu:', MainMenu);
      ctx.session = {};
    } catch (error) {
      console.error('askForSubscription xatolik:', error);
      await ctx.reply("❌ Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
    }
  }
}
