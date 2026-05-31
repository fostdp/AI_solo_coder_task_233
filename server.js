const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3001;
const SCORES_FILE = path.join(__dirname, 'scores.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon'
};

function readScores() {
  try {
    if (fs.existsSync(SCORES_FILE)) {
      const data = fs.readFileSync(SCORES_FILE, 'utf8');
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('读取成绩文件失败:', error);
    return [];
  }
}

function saveScores(scores) {
  try {
    fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2), 'utf8');
  } catch (error) {
    console.error('保存成绩文件失败:', error);
  }
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 Not Found</h1>');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>500 Internal Server Error</h1>');
      }
      return;
    }
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

function parseRequestBody(req, callback) {
  let body = '';
  
  req.on('data', (chunk) => {
    body += chunk.toString();
  });
  
  req.on('end', () => {
    try {
      const data = body ? JSON.parse(body) : {};
      callback(null, data);
    } catch (err) {
      callback(err, null);
    }
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;
  
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }
  
  if (pathname === '/api/scores' && method === 'GET') {
    const scores = readScores();
    sendJson(res, 200, scores);
    return;
  }
  
  if (pathname === '/api/scores' && method === 'POST') {
    parseRequestBody(req, (err, data) => {
      if (err) {
        sendJson(res, 400, { error: '无效的 JSON 数据' });
        return;
      }
      
      const { playerName, score, disasterType, timeUsed, won } = data;
      
      if (!playerName || score === undefined) {
        sendJson(res, 400, { error: '缺少必要的参数' });
        return;
      }
      
      const newScore = {
        id: Date.now(),
        playerName,
        score,
        disasterType,
        timeUsed,
        won,
        date: new Date().toISOString()
      };
      
      const scores = readScores();
      scores.unshift(newScore);
      
      const top100 = scores.slice(0, 100);
      saveScores(top100);
      
      sendJson(res, 200, { success: true, score: newScore });
    });
    return;
  }
  
  if (pathname === '/api/scores/top10' && method === 'GET') {
    const scores = readScores();
    const top10 = scores
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    sendJson(res, 200, top10);
    return;
  }
  
  let filePath = path.join(PUBLIC_DIR, pathname);
  
  if (pathname === '/' || pathname === '') {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }
  
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      if (pathname !== '/' && pathname !== '') {
        filePath = path.join(PUBLIC_DIR, pathname + '.html');
      }
    }
    
    serveStaticFile(res, filePath);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`端口 ${PORT} 已被占用，尝试端口 ${PORT + 1}...`);
    server.listen(PORT + 1);
  } else {
    console.error('服务器错误:', err);
  }
});

server.listen(PORT, () => {
  const actualPort = server.address().port;
  console.log(`服务器运行在 http://localhost:${actualPort}`);
  console.log(`游戏页面: http://localhost:${actualPort}/`);
});
