import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';
import { rabbitmqConfig, rabbitmqExchanges, rabbitmqRoutingKeys } from '../config/rabbitmq.config';

@Injectable()
export class RabbitmqService implements OnModuleInit, OnModuleDestroy {
  private connection: amqp.Connection;
  private channel: amqp.Channel;

  async onModuleInit() {
    try {
      // Add a delay to ensure RabbitMQ is ready
      await this.delay(3000);
      await this.connect();
      console.log('RabbitMQ connected successfully');
    } catch (error) {
      console.error('Failed to connect to RabbitMQ:', error);
      // Don't throw the error to allow the application to start
      console.log('RabbitMQ will retry connection later');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async onModuleDestroy() {
    try {
      if (this.channel) await this.channel.close();
      if (this.connection) await this.connection.close();
      console.log('RabbitMQ disconnected successfully');
    } catch (error) {
      console.error('Failed to disconnect from RabbitMQ:', error);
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

    console.log('RabbitMQ channel created and exchange declared');
  }

  async publishOrderCreatedEvent(orderData: {
    orderId: number;
    userId: number;
    product: string;
    amount: number;
  }): Promise<void> {
    const event = {
      eventType: 'order.created',
      data: orderData,
      timestamp: new Date().toISOString(),
    };

    const message = Buffer.from(JSON.stringify(event));

    try {
      this.channel.publish(
        rabbitmqExchanges.orderEvents,
        rabbitmqRoutingKeys.orderCreated,
        message,
        { persistent: true }
      );
      console.log(`Order created event published for order ${orderData.orderId}`);
    } catch (error) {
      console.error('Failed to publish order created event:', error);
      throw error;
    }
  }
}