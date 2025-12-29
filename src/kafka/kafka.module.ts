import { Module, forwardRef } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { KafkaConsumer } from './kafka.consumer';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [forwardRef(() => NotificationsModule)],
  providers: [KafkaService, KafkaConsumer],
  exports: [KafkaService],
})
export class KafkaModule {}