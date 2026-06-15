const https = require('https');
const fs = require('fs');

/**
 * 测试所有可能的数据源
 * 找出哪个数据源可以正确获取到网球排名数据
 */

function fetchData(url, timeout = 15000) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': '*/*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
      },
      timeout
    };

    console.log(`\n请求: ${url}`);

    const req = https.request(options, (res) => {
      console.log(`状态码: ${res.statusCode}`);
      
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data,
          length: data.length
        });
      });
    });

    req.on('error', (err) => {
      console.log(`错误: ${err.message}`);
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('请求超时'));
    });

    req.end();
  });
}

async function testAllSources() {
  const sources = [
    {
      name: 'live-tennis.eu (ATP)',
      url: 'https://live-tennis.eu/en/atp-live-ranking',
      expected: 'Sinner|Alcaraz|Djokovic'
    },
    {
      name: 'live-tennis.eu (WTA)',
      url: 'https://live-tennis.eu/en/wta-live-ranking',
      expected: 'Sabalenka|Swiatek|Gauff'
    },
    {
      name: 'ATP官网',
      url: 'https://www.atptour.com/en/rankings/singles',
      expected: 'rankings'
    },
    {
      name: 'WTA官网',
      url: 'https://www.wtatennis.com/rankings/singles',
      expected: 'rankings'
    }
  ];

  const results = [];

  for (const source of sources) {
    try {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`测试: ${source.name}`);
      console.log('='.repeat(60));

      const result = await fetchData(source.url);
      
      // 检查是否包含预期数据
      const hasData = new RegExp(source.expected, 'i').test(result.data);
      
      // 检查是否是JavaScript渲染的页面
      const isSPA = result.data.includes('<div id="app">') || 
                    result.data.includes('<div id="root">') || 
                    (result.data.includes('<script') && !hasData);
      
      // 检查是否有API端点
      const apiMatches = result.data.match(/https?:\/\/[^"'<>\s]+\.(json|api)[^"'<>\s]*/g) || [];
      
      console.log(`数据长度: ${result.length} 字符`);
      console.log(`是否包含球员数据: ${hasData ? '✓ 是' : '✗ 否'}`);
      console.log(`是否是SPA页面: ${isSPA ? '是（需要浏览器渲染）' : '否（静态HTML）'}`);
      console.log(`找到API端点: ${apiMatches.length} 个`);
      
      if (apiMatches.length > 0) {
        console.log('API端点列表:');
        apiMatches.slice(0, 5).forEach(api => console.log(`  - ${api}`));
      }
      
      // 保存HTML用于分析
      const filename = `debug-${source.name.replace(/[\s\/()]/g, '-')}.html`;
      fs.writeFileSync(filename, result.data);
      console.log(`已保存: ${filename}`);
      
      results.push({
        name: source.name,
        success: hasData && !isSPA,
        isSPA: isSPA,
        hasData: hasData,
        length: result.length,
        apiEndpoints: apiMatches
      });

    } catch (error) {
      console.log(`测试失败: ${error.message}`);
      results.push({
        name: source.name,
        success: false,
        error: error.message
      });
    }
  }

  // 输出总结
  console.log(`\n\n${'='.repeat(60)}`);
  console.log('测试总结');
  console.log('='.repeat(60));
  
  results.forEach(r => {
    const status = r.success ? '✓ 可用' : (r.isSPA ? '⚠ SPA页面' : '✗ 不可用');
    console.log(`${status} - ${r.name} (${r.length || 0} 字符)`);
    
    if (r.apiEndpoints && r.apiEndpoints.length > 0) {
      console.log('  推荐的API端点:');
      r.apiEndpoints.slice(0, 3).forEach(api => console.log(`    ${api}`));
    }
  });
}

testAllSources().catch(console.error);
