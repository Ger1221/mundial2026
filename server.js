/* =========================================================
   Backend — Mundial FIFA 2026
   Express + MongoDB. Sirve la página web y expone la API que
   guarda/lee el estado compartido de los marcadores.

   Un solo documento en Mongo guarda el estado del torneo.
   Cada escritura sube un "rev" (revisión) para que los demás
   dispositivos sepan que hubo un cambio.
   ========================================================= */
   
const express = require('express');
const cors = require('cors');
const path = require('path');
const dns = require('node:dns');
const { MongoClient } = require('mongodb');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Sirve el frontend (public/index.html) desde el mismo servidor
app.use(express.static(path.join(__dirname, 'public')));

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Falta la variable de entorno MONGODB_URI');
  process.exit(1);
}

const DB_NAME = 'mundial2026';
const COLLECTION = 'estado';
const DOC_ID = 'torneo';          // usamos un único documento con todo el estado

const client = new MongoClient(uri);
let col;

// GET /api/state → devuelve el estado compartido (o null si aún no existe)
app.get('/api/state', async (req, res) => {
  try {
    const doc = await col.findOne({ _id: DOC_ID });
    res.json(doc || null);
  } catch (e) {
    res.status(500).json({ error: 'No se pudo leer el estado' });
  }
});

// PUT /api/state → guarda el estado completo y sube la revisión
app.put('/api/state', async (req, res) => {
  try {
    const { groups, r32, r16, r8, sf, clientId } = req.body;
    const prev = await col.findOne({ _id: DOC_ID });
    const rev = (prev && prev.rev ? prev.rev : 0) + 1;
    const doc = {
      _id: DOC_ID,
      groups, r32, r16, r8, sf,
      clientId: clientId || null,
      rev,
      updatedAt: new Date(),
    };
    await col.replaceOne({ _id: DOC_ID }, doc, { upsert: true });
    res.json({ ok: true, rev });
  } catch (e) {
    res.status(500).json({ error: 'No se pudo guardar el estado' });
  }
});

// Si alguien entra a una ruta que no es API, mandamos la página
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function start() {
  await client.connect();
  col = client.db(DB_NAME).collection(COLLECTION);
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Servidor Mundial 2026 en el puerto ${port}`));
}

start().catch(err => {
  console.error('Error al iniciar:', err);
  process.exit(1);
});
