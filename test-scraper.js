const https = require('https');

function fetchHTML(url) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 30000
    };

    console.log(`请求URL: ${url}`);

    const req = https.request(options, (res) => {
      console.log(`响应状态码: ${res.statusCode}`);
      
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        console.log(`响应数据长度: ${data.length}`);
        console.log(`前500字符:`);
        console.log(data.substring(0, 500));
        resolve(data);
      });
    });

    req.on('error', (err) => {
      console.error(`请求错误: ${err.message}`);
      reject(err);
    });
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('请求超时'));
    });

    req.end();
  });
}

async function test() {
  try {
    const html = await fetchHTML('https://live-tennis.eu/en/atp-live-ranking');
    
    // 尝试解析
    let text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const lines = text.split(/\s+/);
    
    console.log(`\n解析文本，共 ${lines.length} 个词`);
    console.log(`前20个词:`, lines.slice(0, 20));
    
    // 查找排名模式
    let count = 0;
    for (let i = 0; i < Math.min(lines.length, 100); i++) {
      const rank = parseInt(lines[i]);
      if (!isNaN(rank) && rank > 0 && rank <= 50) {
        console.log(`\n找到排名 ${rank} 在位置 ${i}:`);
        console.log(`  后续5个词:`, lines.slice(i, i+6));
        count++;
        if (count >= 3) break;
      }
    }
    
  } catch (error) {
    console.error('测试失败:', error.message);
  }
}

test();
