import express from 'express';
import bodyParser from 'body-parser';
import authRoutes from './routes/auth/auth.js';
import usersRoutes from './routes/auth/users.js';
import twitterAccountsRoutes from './routes/twitterAccounts.js';
import personasRoutes from './routes/personas.js';
import logger from '../utils/logger.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


// Routes
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/twitter/accounts', twitterAccountsRoutes);
app.use('/personas', personasRoutes);



// Health check endpoint
app.get('/', (req, res) => {
    res.status(200).send('The Blueprint API is running.');
});



export const startApiServer = () => {
    app.listen(PORT, () => {
        logger.info(`API server is running on http://localhost:${PORT}`);
    });
};
