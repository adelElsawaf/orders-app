import { NotificationType } from '../enums/notification-type.enum';

export interface NewNotification {
  eventId: string;
  type: NotificationType;
  payload: object;
}
