module.exports = {
  apps: [{
    name: 'tennis-backend',
    script: 'server.js',
    instances: 1,
    autorestart: true,
    max_memory_restart: '500M',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      JWT_SECRET: 'your-super-secret-jwt-key-change-this-in-production',
      JWT_EXPIRE: '7d',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD: 'admin123',
      MONGODB_URI: 'mongodb://localhost:27017/tennis_gear',
      BALLDONTLIE_API_KEY: 'c315a854-9a8f-4a19-a53d-24fb801ba08a',
      UPLOAD_PATH: './uploads'
    }
  }]
};
