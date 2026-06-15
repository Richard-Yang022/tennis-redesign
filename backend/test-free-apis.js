const https = require('https');

/**
 * 测试免费网球API
 */

function fetchAPI(url, headers = {}, timeout = 15000) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        ...headers
      },
      timeout
    };

    console.log(`\n请求: ${url}`);

    const req = https.request(options, (res) => {
      console.log(`状态码: ${res.statusCode}`);
      console.log(`Content-Type: ${res.headers['content-type']}`);
      
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        console.log(`响应长度: ${data.length} 字符`);
        
        try {
          const jsonData = JSON.parse(data);
          resolve({
            success: true,
            statusCode: res.statusCode,
            data: jsonData,
            preview: JSON.stringify(jsonData).substring(0, 1500)
          });
        } catch (e) {
          resolve({
            success: false,
            statusCode: res.statusCode,
            error: '非JSON响应',
            preview: data.substring(0, 500)
          });
        }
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

async function testFreeWebApi() {
  console.log('\n' + '='.repeat(70));
  console.log('测试 1: FreeWebApi 网球API（完全免费，无需API密钥）');
  console.log('='.repeat(70));
  
  const endpoints = [
    'https://api.freewebapi.com/tennis/rankings/atp',
    'https://api.freewebapi.com/tennis/rankings/wta',
    'https://freewebapi.com/api/tennis/rankings/atp',
    'https://freewebapi.com/api/tennis/atp/rankings'
  ];
  
  for (const url of endpoints) {
    try {
      console.log(`\n尝试端点: ${url}`);
      const result = await fetchAPI(url);
      
      console.log(`结果: ${result.success ? '✓ 成功' : '✗ 失败'}`);
      if (result.success) {
        console.log('数据预览:');
        console.log(result.preview);
        return { success: true, data: result.data, source: 'FreeWebApi' };
      }
    } catch (error) {
      console.log(`请求失败: ${error.message}`);
    }
  }
  
  return { success: false, message: 'FreeWebApi 所有端点都失败' };
}

async function testAllAPIs() {
  console.log('开始测试免费网球API...\n');
  
  // 测试FreeWebApi（最优先，完全免费）
  const freeWebApiResult = await testFreeWebApi();
  
  // 总结
  console.log('\n' + '='.repeat(70));
  console.log('测试总结');
  console.log('='.repeat(70));
  
  console.log(`\n1. FreeWebApi: ${freeWebApiResult.success ? '✓ 可用' : '✗ 不可用'}`);
  if (freeWebApiResult.success) {
    console.log('   建议: 这是最佳选择，完全免费且无需API密钥');
    console.log('   数据格式:');
    console.log(JSON.stringify(freeWebApiResult.data, null, 2).substring(0, 500));
  } else {
    console.log('   提示: FreeWebApi不可用，可能需要查看文档确认正确的API端点');
  }
  
  console.log('\n' + '='.repeat(70));
}

testAllAPIs().catch(console.error);
