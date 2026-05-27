const http = require('http');
const payload = JSON.stringify({
  vehicle_id: 1,
  user_id: 1,
  inspection_type: 'full inspection',
  description: 'Check brakes, engine, and tires',
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/create-inspection-request',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
  },
};

const req = http.request(options, (res) => {
  let data = '';
  console.log('STATUS:', res.statusCode);
  console.log('HEADERS:', JSON.stringify(res.headers));
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { console.log('BODY:', data); });
});

req.on('error', (e) => { console.error('REQUEST ERROR', e); });
req.write(payload);
req.end();
