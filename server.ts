import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Data persistence
  const DATA_FILE = path.join(process.cwd(), 'listings.json');
  let listings: any[] = [];
  if (fs.existsSync(DATA_FILE)) {
    try {
      listings = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    } catch (e) {
      listings = [];
    }
  }

  const saveListings = () => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(listings, null, 2));
  };

  // API Routes
  app.get('/api/listings', (req, res) => {
    res.json(listings.filter(l => l.status === 'active'));
  });

  app.get('/api/my-listings', (req, res) => {
    const ownerId = req.query.ownerId as string;
    res.json(listings.filter(l => l.ownerId === ownerId && l.status !== 'deleted'));
  });

  app.post('/api/listings', (req, res) => {
    console.log('Incoming Listing:', req.body);
    try {
      const newListing = {
        ...req.body,
        id: Math.random().toString(36).slice(2) + Date.now(),
        createdAt: Date.now()
      };
      listings.push(newListing);
      saveListings();
      console.log('Saved Listing Successfully:', newListing.id);
      res.json(newListing);
    } catch (e: any) {
      console.error('Save Error:', e);
      res.status(500).json({ error: e.message });
    }
  });

  app.patch('/api/listings/:id', (req, res) => {
    const { id } = req.params;
    const index = listings.findIndex(l => l.id === id);
    if (index !== -1) {
      listings[index] = { ...listings[index], ...req.body };
      saveListings();
      res.json(listings[index]);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
