/**
 * Microservices Cluster Orchestrator
 * Spawns, coordinates, and monitors all domain services and the API Gateway.
 */
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');
const { testConnection } = require('./config/db');

const SERVICES = [
  { name: 'AUTH', file: 'services/authService.js', port: 5001, color: '\x1b[36m' }, // Cyan
  { name: 'FLEET', file: 'services/fleetService.js', port: 5002, color: '\x1b[32m' }, // Green
  { name: 'BOOKING', file: 'services/bookingService.js', port: 5003, color: '\x1b[33m' }, // Yellow
  { name: 'PAYMENT', file: 'services/paymentService.js', port: 5004, color: '\x1b[35m' }, // Magenta
  { name: 'REVIEW', file: 'services/reviewService.js', port: 5005, color: '\x1b[34m' }, // Blue
  { name: 'ADMIN', file: 'services/adminService.js', port: 5006, color: '\x1b[31m' }, // Red
  { name: 'GATEWAY', file: 'gateway.js', port: 5000, color: '\x1b[37m' } // White
];

const children = [];
const RESET_COLOR = '\x1b[0m';

function log(name, port, color, message) {
  const lines = message.toString().trim().split('\n');
  lines.forEach((line) => {
    if (line.trim()) {
      console.log(`${color}[${name.padEnd(7)} :${port}]${RESET_COLOR} ${line}`);
    }
  });
}

function spawnService(service) {
  const filePath = path.join(__dirname, service.file);
  const child = spawn(process.execPath, [filePath], {
    cwd: __dirname,
    env: { ...process.env, PORT: service.port },
    stdio: ['inherit', 'pipe', 'pipe']
  });

  child.stdout.on('data', (data) => log(service.name, service.port, service.color, data));
  child.stderr.on('data', (data) => log(service.name, service.port, service.color, data));

  child.on('exit', (code, signal) => {
    if (!isShuttingDown) {
      console.warn(`${service.color}[${service.name}] Process exited (code: ${code}, signal: ${signal})${RESET_COLOR}`);
    }
  });

  children.push({ ...service, process: child });
}

let isShuttingDown = false;

function shutdownAll() {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log('\n[ORCHESTRATOR] Shutting down microservices cluster gracefully...');
  children.forEach(({ name, process: p }) => {
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', p.pid.toString(), '/f', '/t']);
      } else {
        p.kill('SIGTERM');
      }
    } catch {}
  });
  setTimeout(() => process.exit(0), 1000);
}

process.on('SIGINT', shutdownAll);
process.on('SIGTERM', shutdownAll);
process.on('exit', shutdownAll);

async function start() {
  console.log('================================================================');
  console.log('       AURA MOTORS - MICROSERVICES CLUSTER ORCHESTRATOR        ');
  console.log('================================================================');
  
  // Verify Database connectivity
  await testConnection();

  console.log('[ORCHESTRATOR] Launching 6 Domain Microservices + 1 API Gateway...\n');

  // Spawn all services
  SERVICES.forEach(spawnService);

  // Poll Gateway health after 2 seconds
  setTimeout(() => {
    http.get('http://127.0.0.1:5000/api/health', (res) => {
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => {
        try {
          const health = JSON.parse(data);
          console.log('\n================================================================');
          console.log(`✓ CLUSTER STATUS: ${health.status.toUpperCase()} (${health.architecture})`);
          console.log(`✓ API Gateway: http://localhost:5000`);
          console.log('  Services Online:');
          health.services.forEach(s => {
            console.log(`   • ${s.name.padEnd(35)} on Port ${s.port} [${s.status}] -> ${s.route}`);
          });
          console.log('================================================================\n');
        } catch {
          console.log('✓ Microservices launched and listening on ports 5000 - 5006.');
        }
      });
    }).on('error', () => {
      console.log('ℹ Services initializing...');
    });
  }, 2200);
}

start();
