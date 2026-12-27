import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { healthRouter } from './routes/health';
import { authRouter } from './routes/auth';
import { documentsRouter } from './routes/documents';
import { sharesRouter } from './routes/shares';
import { bloodworkRouter } from './routes/bloodwork';
import { getAllowedOrigins } from './config';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(helmet());
app.use(
  cors({
    // Allow-list from CORS_ORIGIN; no header is sent for other origins.
    origin: (origin, callback) => {
      callback(null, origin !== undefined && getAllowedOrigins().includes(origin));
    },
  }),
);
// Document uploads use multipart (multer) with their own limit; JSON bodies stay small.
app.use(express.json({ limit: '100kb' }));

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/documents', documentsRouter);
app.use('/api/shares', sharesRouter);
app.use('/api/bloodwork', bloodworkRouter);

app.use(errorHandler);

export { app };
