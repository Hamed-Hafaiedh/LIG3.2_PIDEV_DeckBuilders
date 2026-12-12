import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import adminUsersRoutes from './routes/adminUsersRoutes.js';
import developerRoutes from './routes/developerRoutes.js';
import organizationRoutes from './routes/organizationRoutes.js';
import { publicSkillRouter, adminSkillRouter } from './routes/skillRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const createApp = () => {
  const app = express();

  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
  app.use(
    cors({
      origin: allowedOrigin,
      credentials: true,
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'devondeck-backend' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/skills', publicSkillRouter);
  app.use('/api/developers', developerRoutes);
  app.use('/api/organizations', organizationRoutes);
  app.use('/api/admin/users', adminUsersRoutes);
  app.use('/api/admin/skills', adminSkillRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

export default createApp;