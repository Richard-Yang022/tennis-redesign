// 测试脚本：抓取数据源原始HTML并分析结构
const https = require('https');
const fs = require('fs');

function fetchHTML(url) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
      },
      timeout: 30000
    };

    console.log(`正在请求: ${url}`);

    const req = https.request(options, (res) => {
      console.log(`响应状态码: ${res.statusCode}`);
      console.log(`响应头Content-Type: ${res.headers['content-type']}`);
      
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        console.log(`响应数据长度: ${data.length} 字节`);
        
        // 检测是否是JavaScript渲染的页面
        if (data.includes('<script') && !data.includes('Jannik') && !data.includes('Sinner')) {
          console.log('警告: 页面可能是JavaScript渲染的，需要查看API接口');
        }
        
        // 保存原始HTML
        fs.writeFileSync('test-output.html', data);
        console.log('原始HTML已保存到 test-output.html');
        
        // 输出关键部分
        console.log('\n=== 前2000字符 ===');
        console.log(data.substring(0, 2000));
        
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
    console.log('========== 测试 live-tennis.eu ==========\n');
    await fetchHTML('https://live-tennis.eu/en/atp-live-ranking');
    
    console.log('\n========== 测试ATP官网 ==========\n');
    await fetchHTML('https://www.atptour.com/en/rankings/singles');
  } catch (error) {
    console.error('测试失败:', error);
  }
}

test();
