import { Markup } from 'telegraf';

export const Phone_number_keyboard = Markup.keyboard([
  [Markup.button.contactRequest('📲 Telefon raqamni yuboring')],
])
  .resize()
  .oneTime();
