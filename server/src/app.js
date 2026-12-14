import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIENT_ORIGIN } from './config.js';
import { initSchema } from './db.js';
import { HttpError } from './errors.js';
import authRoutes from './routes/auth.js';
import buildingRoutes from './routes/buildings.js';
import roomRoutes from './routes/rooms.js';
import bedRoutes from './routes/beds.js';
import studentRoutes from './routes/students.js';
import applicationRoutes from './routes/applications.js';
import userRoutes from './routes/users.js';
import statsRoutes from './routes/stats.js';
import contractRoutes from './routes/contracts.js';
import invoiceRoutes from './routes/invoices.js';
import notificationRoutes from './routes/notifications.js';
import maintenanceRoutes from './routes/maintenance.js';
import transferRoutes from './routes/transfers.js';
import listingRoutes from './routes/listings.js';
import reportRoutes from './routes/reports.js';

const CLIENT_DIST = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../client/dist',
);

export function createApp() {
  initSchema();

  const app = express();
  app.use(cors({ origin: CLIENT_ORIGIN }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'QLKTX API' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/buildings', buildingRoutes);
  app.use('/api/rooms', roomRoutes);
  app.use('/api/beds', bedRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/stats', statsRoutes);
  app.use('/api/contracts', contractRoutes);
  app.use('/api/invoices', invoiceRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/maintenance', maintenanceRoutes);
  app.use('/api/transfers', transferRoutes);
  app.use('/api/listings', listingRoutes);
  app.use('/api/reports', reportRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Không tìm thấy API.' });
  });

  // Phục vụ bản build React khi chạy `npm run build && npm start` (và trong Docker).
  const indexFile = path.join(CLIENT_DIST, 'index.html');
  if (fs.existsSync(indexFile)) {
    app.use(express.static(CLIENT_DIST));
    app.get('*', (_req, res) => {
      res.sendFile(indexFile);
    });
  } else {
    app.use((_req, res) => {
      res.status(404).json({ error: 'Không tìm thấy API.' });
    });
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message, details: err.details });
    }
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Dữ liệu JSON không hợp lệ.' });
    }
    if (err && err.type === 'entity.too.large') {
      return res.status(400).json({ error: 'File vượt quá dung lượng cho phép (5 MB).' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Lỗi máy chủ nội bộ.' });
  });

  return app;
}
