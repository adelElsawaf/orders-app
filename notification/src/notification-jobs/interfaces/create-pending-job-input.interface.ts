import { NotificationChannel } from '../enums/notification-channel.enum';

export interface CreatePendingJobInput {
  notificationId: string;
  channel: NotificationChannel;
  recipient: string;
}
