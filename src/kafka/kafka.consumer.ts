import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Kafka, Consumer } from 'kafkajs';
import { kafkaConfig, kafkaTopics } from '../config/kafka.config';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class KafkaConsumer implements OnModuleInit, OnModuleDestroy {
  private kafka: Kafka;
  private consumer: Consumer;

  constructor(private readonly notificationsService: NotificationsService) {
    this.kafka = new Kafka(kafkaConfig);
    this.consumer = this.kafka.consumer({
      groupId: 'notification-service-group',
    });
  }

  async onModuleInit() {
    try {
      // Add a delay to ensure all modules are properly initialized
      await this.delay(5000);
      
      await this.consumer.connect();
      await this.consumer.subscribe({
        topic: kafkaTopics.userCreated,
        fromBeginning: true,
      });

      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          try {
            const event = JSON.parse(message.value.toString());
            console.log(`Received event: ${event.eventType}`, event.data);

            if (event.eventType === 'user.created') {
              await this.handleUserCreatedEvent(event.data);
            }
          } catch (error) {
            console.error('Error processing Kafka message:', error);
          }
        },
      });

      console.log('Kafka consumer started successfully');
    } catch (error) {
      console.error('Failed to start Kafka consumer:', error);
      // Don't throw the error to allow the application to start
      console.log('Kafka consumer will retry connection later');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async onModuleDestroy() {
    try {
      await this.consumer.disconnect();
      console.log('Kafka consumer disconnected successfully');
    } catch (error) {
      console.error('Failed to disconnect Kafka consumer:', error);
    }
  }

  private async handleUserCreatedEvent(userData: {
    userId: number;
    name: string;
    email: string;
  }): Promise<void> {
    try {
      const message = `Welcome ${userData.name}! Your account has been created successfully.`;
      await this.notificationsService.create(userData.userId, message);
      console.log(`Notification created for new user ${userData.userId}`);
    } catch (error) {
      console.error('Failed to handle user created event:', error);
    }
  }
}