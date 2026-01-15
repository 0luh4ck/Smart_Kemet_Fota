const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(express.static('.')); // Servir les fichiers à la racine aussi

// Connexion MongoDB avec retry et gestion d'erreur améliorée
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kemet_fota';

// Configuration MongoDB avec options de retry
const mongooseOptions = {
  serverSelectionTimeoutMS: 5000, // Timeout après 5 secondes
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  retryWrites: true
};

// Fonction de connexion avec retry
async function connectMongoDB() {
  try {
    await mongoose.connect(MONGODB_URI, mongooseOptions);
    console.log('✅ Connecté à MongoDB');

    // Gestion des événements de connexion
    mongoose.connection.on('error', (err) => {
      console.error('❌ Erreur MongoDB:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB déconnecté. Tentative de reconnexion...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnecté');
    });

    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error.message);
    console.log('\n💡 Solutions possibles:');
    console.log('   1. Démarrer MongoDB localement: sudo systemctl start mongod');
    console.log('   2. Utiliser MongoDB Atlas (cloud): Modifiez MONGODB_URI dans .env');
    console.log('   3. Installer MongoDB: https://www.mongodb.com/try/download/community');
    console.log('\n⚠️  Le serveur démarre en mode dégradé (sans base de données)');
    return false;
  }
}

// Connexion MongoDB (non-bloquante)
connectMongoDB();

// Import des routes
const vehicleRoutes = require('./routes/vehicles');
const fotaRoutes = require('./routes/fota');
const aiRoutes = require('./routes/ai');

app.use('/api/vehicles', vehicleRoutes);
app.use('/api/fota', fotaRoutes);
app.use('/api/ai', aiRoutes);

// Route racine
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// WebSocket pour communication temps réel
io.on('connection', (socket) => {
  console.log('🔌 Client connecté:', socket.id);

  socket.on('vehicle-register', async (data) => {
    const Vehicle = require('./models/Vehicle');
    try {
      const vehicle = await Vehicle.findOne({ vin: data.vin });
      if (vehicle) {
        vehicle.socketId = socket.id;
        vehicle.isOnline = true;
        await vehicle.save();
        socket.emit('vehicle-registered', { success: true, vehicle });
        io.emit('vehicle-status-update', { vin: vehicle.vin, isOnline: true });
      }
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  socket.on('vehicle-status', async (data) => {
    const Vehicle = require('./models/Vehicle');
    try {
      const vehicle = await Vehicle.findOne({ vin: data.vin });
      if (vehicle) {
        vehicle.status = data.status;
        vehicle.battery = data.battery || vehicle.battery;
        vehicle.networkCoverage = data.networkCoverage || vehicle.networkCoverage;
        vehicle.isCharging = data.isCharging || false;
        vehicle.isMoving = data.isMoving || false;
        vehicle.lastUpdate = new Date();
        await vehicle.save();
        io.emit('vehicle-status-update', vehicle.toObject());
      }
    } catch (error) {
      console.error('Erreur mise à jour statut:', error);
    }
  });

  socket.on('fota-status', async (data) => {
    io.emit('fota-update', data);
  });

  socket.on('disconnect', async () => {
    const Vehicle = require('./models/Vehicle');
    try {
      const vehicle = await Vehicle.findOne({ socketId: socket.id });
      if (vehicle) {
        vehicle.isOnline = false;
        vehicle.socketId = null;
        await vehicle.save();
        io.emit('vehicle-status-update', { vin: vehicle.vin, isOnline: false });
      }
    } catch (error) {
      console.error('Erreur déconnexion:', error);
    }
    console.log('🔌 Client déconnecté:', socket.id);
  });
});

// Exporter io pour utilisation dans les routes
app.set('io', io);

// Middleware pour rendre io accessible dans les routes
app.use((req, res, next) => {
  req.app.set('io', io);
  next();
});

const PORT = process.env.PORT || 3000;

// Fonction pour démarrer le serveur avec gestion d'erreur du port
function startServer(port) {
  server.listen(port, () => {
    console.log(`🚀 Serveur démarré sur le port ${port}`);
    console.log(`📱 Interface Admin: http://localhost:${port}/public/admin.html`);
    console.log(`🎮 Interface Cockpit: http://localhost:${port}/public/cockpit.html`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Le port ${port} est déjà utilisé`);
      console.log(`💡 Solutions:`);
      console.log(`   1. Arrêter le processus: lsof -ti:${port} | xargs kill -9`);
      console.log(`   2. Utiliser un autre port: PORT=${port + 1} npm start`);
      const alternativePort = port + 1;
      console.log(`\n🔄 Tentative sur le port ${alternativePort}...`);
      startServer(alternativePort);
    } else {
      console.error('❌ Erreur serveur:', err);
      process.exit(1);
    }
  });
}

startServer(PORT);
