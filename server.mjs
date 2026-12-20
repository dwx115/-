import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT || 8088);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
};

function isPrivateLanIpv4(ip) {
  if (ip.startsWith('192.168.')) return 3;
  if (ip.startsWith('10.')) return 2;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) return 1;
  return 0;
}

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const [name, addrs] of Object.entries(nets)) {
    if (!addrs) continue;
    const isVirtual = /vEthernet|VirtualBox|VMware|WSL|Hyper-V|Docker|Loopback/i.test(name);
    for (const info of addrs) {
      if (info.family !== 'IPv4' || info.internal) continue;
      candidates.push({
        name,
        address: info.address,
        score: isPrivateLanIpv4(info.address) * 10 - (isVirtual ? 8 : 0),
      });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates;
}

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error('❌ 未找到 dist/index.html，请先运行 npm.cmd run build');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  let relPath = decodeURIComponent(reqUrl.pathname);
  if (relPath === '/') relPath = '/index.html';

  const resolved = path.resolve(DIST_DIR, '.' + relPath);
  if (!resolved.startsWith(DIST_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let targetFile = resolved;
  if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
    targetFile = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(targetFile).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(targetFile, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
    });
    res.end(content);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const lanList = getLanAddresses();
  const primary = lanList[0]?.address || '本机局域网IP';

  console.log('\n============================================================');
  console.log(' 🌻 植物大战僵尸 · 学科大作战（小米电视局域网服务已启动）');
  console.log('============================================================');
  console.log(` 电脑本机预览地址： http://localhost:${PORT}`);
  console.log(` 小米电视浏览器地址： http://${primary}:${PORT}`);
  if (lanList.length > 1) {
    console.log(' 其他可用局域网地址：');
    for (const item of lanList.slice(1)) {
      console.log(`   - http://${item.address}:${PORT}  (${item.name})`);
    }
  }
  console.log('------------------------------------------------------------');
  console.log(' 使用说明：');
  console.log(' 1. 确保小米电视与本电脑连接在同一个 Wi-Fi / 路由器下');
  console.log(' 2. 在小米电视打开【电视浏览器】输入上方局域网地址即可游玩');
  console.log(' 3. 建议在电视浏览器中设为全屏，使用遥控器方向键和确认键操作');
  console.log(' 按 Ctrl+C 可关闭服务');
  console.log('============================================================\n');
});
