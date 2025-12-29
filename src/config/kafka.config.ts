export const kafkaConfig = {
  clientId: process.env.KAFKA_CLIENT_ID || 'event-driven-poc',
  brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
  retry: {
    retries: 5,
    initialRetryTime: 1000,
  },
};

export const kafkaTopics = {
  userCreated: 'user.created',
};