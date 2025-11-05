import { Context } from 'telegraf';
import { BotSession } from './session.type';

export interface BotContext extends Context {
  session: BotSession;
}
