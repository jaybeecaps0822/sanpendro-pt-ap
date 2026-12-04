import './env';
import fs from 'fs';
import path from 'path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './env';
import { authRouter } from './routes/auth';
import { healthRouter } from './routes/health';
import { patientsRouter } from './routes/patients';
import { tasksRouter } from './routes/tasks';
import { notificationsRouter } from './routes/notifications';
import { notesRouter } from './routes/notes';
import { studentsRouter } from './routes/students';
import { reviewsRouter } from './routes/reviews';
import { patientDraftsRouter } from './routes/patientDrafts';
import { appointmentsRouter } from './routes/appointments';
import { errorHandler, notFound } from './middleware/error';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: false,
      xFrameOptions: false,
      crossOriginResourcePolicy: false,
      crossOriginOpenerPolicy: false,
    }),
  );
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan(process.env.NODE_ENV !== 'production' ? 'dev' : 'combined'));

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/patients', patientsRouter);
  app.use('/api/tasks', tasksRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/notes', notesRouter);
  app.use('/api/students', studentsRouter);
  app.use('/api/reviews', reviewsRouter);
  app.use('/api/patient-drafts', patientDraftsRouter);
  app.use('/api/appointments', appointmentsRouter);

  app.use('/api', notFound);

  const webDistDir = [
    path.resolve(__dirname, 'public'),
    path.resolve(__dirname, '../../web/dist'),
    path.resolve(process.cwd(), 'dist/public'),
    path.resolve(process.cwd(), 'apps/web/dist'),
  ].find((dir) => fs.existsSync(path.join(dir, 'index.html')));

  if (webDistDir) {
    app.use(
      express.static(webDistDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-store');
          }
        },
      }),
    );
    app.get('*', (req, res) => {
      if (req.path.startsWith('/assets/')) {
        res.status(404).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(path.join(webDistDir, 'index.html'));
    });
  } else {
    app.use(notFound);
  }

  app.use(errorHandler);
  return app;
}

if (require.main === module) {
  const app = createApp();
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`APEX API listening on http://0.0.0.0:${env.port}`);
  });
}
