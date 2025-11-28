const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/config');
const { connectKafka } = require('./config/kafka');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api', taskRoutes);

// Health Check
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Start Server
const start = async () => {
    await connectKafka();
    app.listen(config.port, () => {
        console.log(`Task Router Service running on port ${config.port}`);
    });
};

start();
