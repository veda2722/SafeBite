const http = require('http');
const data = JSON.stringify({ userProfile: { allergies: ['none'], conditions: [], dietary: [] } });
const opts = {
  method: 'POST',
  hostname: 'localhost',
  port: 3000,
  path: '/api/recommendation',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
  },
};

const req = http.request(opts, (res) => {
  let d = '';
  res.on('data', (c) => (d += c));
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    try {
      console.log('BODY', JSON.parse(d));
    } catch (e) {
      console.log('BODY (raw)', d);
    }
  });
});

req.on('error', (e) => {
  console.error('REQ ERROR:', e.message);
});
req.write(data);
req.end();
