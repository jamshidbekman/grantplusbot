export interface BotSession {
  step?:
    | 'waiting_for_first_name'
    | 'waiting_for_phone_number'
    | 'waiting_for_channel_subscription';
  first_name?: string;
  phone_number?: string;
  message?: number;
}
