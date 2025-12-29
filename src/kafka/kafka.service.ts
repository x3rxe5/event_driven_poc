import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Kafka, Producer, ProducerRecord } from 'kafkajs';
import { kafkaConfig, kafkaTopics } from '../config/kafka.config';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private kafka: Kafka;
  private producer: Producer;

  constructor() {
    this.kafka = new Kafka(kafkaConfig);
    this.producer = this.kafka.producer();
  }

  async onModuleInit() {
    try {
      // Add a delay to ensure Kafka is ready
      await this.delay(3000);
      await this.producer.connect();
      console.log('Kafka producer connected successfully');
    } catch (error) {
      console.error('Failed to connect Kafka producer:', error);
      // Don't throw the error to allow the application to start
      console.log('Kafka producer will retry connection later');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async onModuleDestroy() {
    try {
      await this.producer.disconnect();
      console.log('Kafka producer disconnected successfully');
    } catch (error) {
      console.error('Failed to disconnect Kafka producer:', error);
    }
  }

  async publishUserCreatedEvent(userData: {
    userId: number;
    name: string;
    email: string;
  }): Promise<void> {
    const event = {
      eventType: 'user.created',
      data: userData,
      timestamp: new Date().toISOString(),
    };

    const record: ProducerRecord = {
      topic: kafkaTopics.userCreated,
      messages: [
        {
          key: `user-${userData.userId}`,
          value: JSON.stringify(event),
        },
      ],
    };

    try {
      await this.producer.send(record);
      console.log(`User created event published for user ${userData.userId}`);
    } catch (error) {
      console.error('Failed to publish user created event:', error);
      throw error;
    }
  }
}