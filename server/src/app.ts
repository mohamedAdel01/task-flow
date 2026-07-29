import express from 'express';
import cors from 'cors';
import apiRoutes from './routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// API Central Router
app.use('/api', apiRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;
