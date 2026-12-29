import { NotificationChannel } from '../../notification-jobs/enums/notification-channel.enum';
import { NotificationType } from '../enums/notification-type.enum';

export const NOTIFICATION_CHANNELS: Record<
  NotificationType,
  NotificationChannel[]
> = {
  [NotificationType.ORDER_RECEIPT]: [NotificationChannel.EMAIL],
};
