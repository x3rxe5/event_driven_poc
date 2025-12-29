import { Module, forwardRef } from '@nestjs/common';
import { RabbitmqService } from './rabbitmq.service';
import { RabbitmqConsumer } from './rabbitmq.consumer';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [forwardRef(() => NotificationsModule)],
  providers: [RabbitmqService, RabbitmqConsumer],
  exports: [RabbitmqService],
})
export class RabbitmqModule {}