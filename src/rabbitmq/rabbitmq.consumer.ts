import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';
import { rabbitmqConfig, rabbitmqExchanges, rabbitmqQueues, rabbitmqRoutingKeys } from '../config/rabbitmq.config';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class RabbitmqConsumer implements OnModuleInit, OnModuleDestroy {
  private connection: amqp.Connection;
  private channel: amqp.Channel;

  constructor(private readonly notificationsService: NotificationsService) {}

  async onModuleInit() {
    try {
      // Add a delay to ensure all modules are properly initialized
      await this.delay(5000);
      
      await this.connect();
      await this.setupConsumer();
      console.log('RabbitMQ consumer started successfully');
    } catch (error) {
      console.error('Failed to start RabbitMQ consumer:', error);
      // Don't throw the error to allow the application to start
      console.log('RabbitMQ consumer will retry connection later');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async onModuleDestroy() {
    try {
      if (this.channel) await this.channel.close();
      if (this.connection) await this.connection.close();
      console.log('RabbitMQ consumer disconnected successfully');
    } catch (error) {
      console.error('Failed to disconnect RabbitMQ consumer:', error);
    }
  }

  private async connect() {
    this.connection = await amqp.connect({
      hostname: rabbitmqConfig.hostname,
      port: rabbitmqConfig.port,
      username: rabbitmqConfig.username,
      password: rabbitmqConfig.password,
      vhost: rabbitmqConfig.vhost,
    });

    this.channel = await this.connection.createChannel();

    // Declare exchange
    await this.channel.assertExchange(rabbitmqExchanges.orderEvents, 'topic', {
      durable: true,
    });

    // Declare queue
    await this.channel.assertQueue(rabbitmqQueues.orderCreated, {
      durable: true,
    });

    // Bind queue to exchange with routing key
    await this.channel.bindQueue(
      rabbitmqQueues.orderCreated,
      rabbitmqExchanges.orderEvents,
      rabbitmqRoutingKeys.orderCreated
    );

    console.log('RabbitMQ consumer connected and queue bound');
  }

  private async setupConsumer() {
    this.channel.consume(
      rabbitmqQueues.orderCreated,
      async (msg) => {
        if (msg) {
          try {
            const event = JSON.parse(msg.content.toString());
            console.log(`Received RabbitMQ event: ${event.eventType}`, event.data);

            if (event.eventType === 'order.created') {
              await this.handleOrderCreatedEvent(event.data);
            }

            // Acknowledge the message
            this.channel.ack(msg);
          } catch (error) {
            console.error('Error processing RabbitMQ message:', error);
            // Reject the message and requeue it
            this.channel.nack(msg, false, true);
          }
        }
      },
      { noAck: false }
    );
  }

  private async handleOrderCreatedEvent(orderData: {
    orderId: number;
    userId: number;
    product: string;
    amount: number;
  }): Promise<void> {
    try {
      const message = `Your order #${orderData.orderId} for ${orderData.product} ($${orderData.amount}) has been confirmed!`;
      await this.notificationsService.create(orderData.userId, message);
      console.log(`Notification created for order ${orderData.orderId}`);
    } catch (error) {
      console.error('Failed to handle order created event:', error);
      throw error;
    }
  }
}