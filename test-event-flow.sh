#!/bin/bash

echo "🚀 Event-Driven Architecture Demo Test Script"
echo "=============================================="
echo ""

# Base URL
BASE_URL="http://localhost:3000"

# Function to make HTTP requests
make_request() {
    local method=$1
    local endpoint=$2
    local data=$3
    
    if [ -n "$data" ]; then
        curl -s -X $method "$BASE_URL$endpoint" \
            -H "Content-Type: application/json" \
            -d "$data"
    else
        curl -s -X $method "$BASE_URL$endpoint"
    fi
    echo ""
}

echo "1️⃣ Creating a new user (triggers Kafka event)..."
USER_RESPONSE=$(make_request "POST" "/users" '{"name": "Alice Smith", "email": "alice@example.com"}')
echo "User created: $USER_RESPONSE"
echo ""

echo "2️⃣ Creating an order for the user (triggers RabbitMQ event)..."
ORDER_RESPONSE=$(make_request "POST" "/orders" '{"userId": 1, "product": "Smartphone", "amount": 599.99}')
echo "Order created: $ORDER_RESPONSE"
echo ""

echo "3️⃣ Checking notifications (should show both events)..."
echo "All notifications:"
make_request "GET" "/notifications"
echo ""

echo "User-specific notifications:"
make_request "GET" "/notifications/user/1"
echo ""

echo "4️⃣ Verifying data consistency..."
echo "Users:"
make_request "GET" "/users"
echo ""

echo "Orders:"
make_request "GET" "/orders"
echo ""

echo "✅ Test completed! Check the application logs to see the event flow:"
echo "   - User creation should trigger Kafka event"
echo "   - Order creation should trigger RabbitMQ event"
echo "   - Notification service should consume both events"
echo ""
echo "📊 You can also monitor:"
echo "   - RabbitMQ Management UI: http://localhost:15672 (guest/guest)"
echo "   - Application logs: docker-compose logs -f app"