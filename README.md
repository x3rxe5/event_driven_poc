# Event-Driven Architecture Demo with NestJS

A small demonstration of event-driven architecture using NestJS, KafkaJS, RabbitMQ, and MySQL. This project showcases how different services can communicate through events using multiple message brokers.

## Architecture Overview

This demo implements a simple e-commerce scenario with three main services:

- **User Service**: Manages user registration and publishes `UserCreated` events to Kafka
- **Order Service**: Handles order creation and publishes `OrderCreated` events to RabbitMQ  
- **Notification Service**: Consumes events from both Kafka and RabbitMQ and creates notification records

## Event Flow

```
User Registration Flow:
Client → User Service → Kafka (UserCreated) → Notification Service → Database

Order Creation Flow:
Client → Order Service → RabbitMQ (OrderCreated) → Notification Service → Database
```

## Technology Stack

- **Framework**: NestJS with TypeScript
- **Database**: MySQL 8.0 with TypeORM
- **Message Brokers**: 
  - Apache Kafka (for user events)
  - RabbitMQ (for order events)
- **API**: RESTful endpoints
- **Container**: Docker for easy setup

## Prerequisites

- Docker and Docker Compose installed
- Node.js 20+ (if running locally without Docker)

## Quick Start with Docker

1. **Clone and start the infrastructure**:
```bash
docker-compose up -d
```

2. **Wait for services to be ready** (about 30-60 seconds):
```bash
# Check if all services are running
docker-compose ps
```

3. **The application will be available at**: http://localhost:3000

## API Endpoints

### User Service
- `POST /users` - Create a new user
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID

### Order Service
- `POST /orders` - Create a new order
- `GET /orders` - Get all orders
- `GET /orders/:id` - Get order by ID
- `GET /orders/user/:userId` - Get orders by user ID

### Notification Service
- `GET /notifications` - Get all notifications
- `GET /notifications/user/:userId` - Get notifications by user ID

## Testing the Event-Driven Flow

### 1. Create a User (triggers Kafka event)
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

**Expected Result**: 
- User is created in the database
- Kafka `UserCreated` event is published
- Notification service consumes the event
- Welcome notification is created in the database

### 2. Create an Order (triggers RabbitMQ event)
```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "product": "Laptop", "amount": 999.99}'
```

**Expected Result**:
- Order is created in the database
- RabbitMQ `OrderCreated` event is published
- Notification service consumes the event
- Order confirmation notification is created in the database

### 3. Check Notifications
```bash
# Get all notifications
curl http://localhost:3000/notifications

# Get notifications for specific user
curl http://localhost:3000/notifications/user/1
```

## Project Structure

```
event-driven-poc/
├── src/
│   ├── users/           # User service module
│   ├── orders/          # Order service module
│   ├── notifications/   # Notification service module
│   ├── kafka/          # Kafka producer and consumer
│   ├── rabbitmq/       # RabbitMQ producer and consumer
│   ├── config/         # Configuration files
│   └── app.module.ts   # Main application module
├── docker-compose.yml   # Docker services orchestration
├── Dockerfile          # Application container definition
└── README.md          # This file
```

## Development Setup (Local)

1. **Install dependencies**:
```bash
npm install
```

2. **Start infrastructure services**:
```bash
docker-compose up -d mysql kafka rabbitmq
```

3. **Set environment variables**:
```bash
# Create .env file
cp .env.example .env
# Edit .env with your configuration
```

4. **Run the application**:
```bash
npm run start:dev
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DB_HOST | MySQL host | localhost |
| DB_PORT | MySQL port | 3306 |
| DB_USERNAME | MySQL username | root |
| DB_PASSWORD | MySQL password | password |
| DB_NAME | Database name | event_driven_poc |
| KAFKA_BROKERS | Kafka broker addresses | localhost:9092 |
| KAFKA_CLIENT_ID | Kafka client ID | event-driven-poc |
| RABBITMQ_HOST | RabbitMQ host | localhost |
| RABBITMQ_PORT | RabbitMQ port | 5672 |
| RABBITMQ_USERNAME | RabbitMQ username | guest |
| RABBITMQ_PASSWORD | RabbitMQ password | guest |

## Monitoring

- **RabbitMQ Management UI**: http://localhost:15672 (guest/guest)
- **Application Logs**: `docker-compose logs -f app`

## Database Schema

The application automatically creates three tables:

- **users**: Stores user information
- **orders**: Stores order information with user relationship
- **notifications**: Stores notification messages with user relationship

## Event Types

### Kafka Events (User Service)
```typescript
interface UserCreatedEvent {
  eventType: 'user.created';
  data: {
    userId: number;
    name: string;
    email: string;
  };
  timestamp: string;
}
```

### RabbitMQ Events (Order Service)
```typescript
interface OrderCreatedEvent {
  eventType: 'order.created';
  data: {
    orderId: number;
    userId: number;
    product: string;
    amount: number;
  };
  timestamp: string;
}
```

## Troubleshooting

### Services not starting
- Check Docker daemon is running
- Ensure ports 3000, 3306, 5672, 9092, 15672 are available
- Check logs: `docker-compose logs [service-name]`

### Database connection issues
- Wait for MySQL to be fully ready (about 30 seconds)
- Check MySQL logs: `docker-compose logs mysql`

### Kafka connection issues
- Ensure Kafka is fully started before the app
- Check Kafka logs: `docker-compose logs kafka`

### RabbitMQ connection issues
- Check RabbitMQ logs: `docker-compose logs rabbitmq`
- Verify RabbitMQ management UI is accessible

## Stopping the Application

```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## License

This is a demonstration project for educational purposes.