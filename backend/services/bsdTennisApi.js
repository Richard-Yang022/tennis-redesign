const https = require('https');

// 加载 .env 文件（如果存在）
try {
  require('dotenv').config();
} catch (e) {
  // dotenv 未安装，忽略
}

const API_KEY = process.env.BSD_TENNIS_API_KEY;
const BASE_URL = process.env.BSD_TENNIS_API_BASE_URL || 'https://tennis.bzzoiro.com/api';

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    // 检查 API Key 是否存在
    if (!API_KEY) {
      reject(new Error('BSD_TENNIS_API_KEY 未配置'));
      return;
    }

    // 确保 BASE_URL 没有尾部斜杠，path 以 / 开头
    const baseUrl = BASE_URL.replace(/\/$/, '');
    const fullPath = path.startsWith('/') ? path : '/' + path;
    const fullUrl = `${baseUrl}${fullPath}`;
    
    const url = new URL(fullUrl);
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method: 'GET',
      headers: {
        'Authorization': `Token ${API_KEY}`,
        'Accept': 'application/json',
        'User-Agent': 'TennisGear-App/1.0'
      },
      // 允许自签名证书（开发环境）
      rejectUnauthorized: false
    };

    console.log(`[BSD API] 请求: ${url.hostname}${options.path}`);

    const req = https.request(options, (res) => {
      let data = '';
      
      console.log(`[BSD API] 响应状态: ${res.statusCode}`);

      res.on('data', chunk => {
        data += chunk;
      });

      res.on('end', () => {
        console.log(`[BSD API] 响应数据长度: ${data.length}`);
        
        // 检查返回的是否是HTML（通常是错误页面）
        const trimmedData = data.trim();
        if (trimmedData.startsWith('<') || trimmedData.startsWith('<!DOCTYPE')) {
          console.error(`[BSD API] 错误: API返回了HTML而不是JSON`);
          console.error(`[BSD API] HTML前200字符:`, data.substring(0, 200));
          reject(new Error('API返回了HTML页面，请检查端点URL是否正确'));
          return;
        }

        // 检查 HTTP 状态码
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          console.log(`[BSD API] 重定向到: ${res.headers.location}`);
          reject(new Error(`重定向: ${res.headers.location}`));
          return;
        }

        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}: ${data.substring(0, 100)}`));
          return;
        }

        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          console.error(`[BSD API] JSON解析失败:`, e.message);
          console.error(`[BSD API] 原始数据前300字符:`, data.substring(0, 300));
          reject(new Error(`解析JSON失败: ${e.message}`));
        }
      });
    });

    req.on('error', (err) => {
      console.error(`[BSD API] 请求错误:`, err.message);
      reject(err);
    });

    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('请求超时'));
    });

    req.end();
  });
}

// 获取排名
async function getRankings(type = 'ATP', top = 100) {
  try {
    console.log(`[BSD API] 开始获取${type}排名，数量: ${top}`);
    
    // BSD API 默认每页50条，需要分页获取
    let allResults = [];
    let page = 1;
    
    while (allResults.length < top) {
      const data = await makeRequest(`/rankings/?type=${type}&page=${page}`);
      
      if (!data.results || data.results.length === 0) {
        break;
      }
      
      allResults = allResults.concat(data.results);
      console.log(`[BSD API] 第${page}页获取到${data.results.length}条数据，累计${allResults.length}条`);
      
      // 如果已经获取足够数据，或者没有下一页了
      if (allResults.length >= top || !data.next) {
        break;
      }
      
      page++;
    }
    
    // 只返回需要的数量
    const results = allResults.slice(0, top);
    console.log(`[BSD API] 获取${type}排名完成，返回${results.length}条数据`);
    return results;
  } catch (error) {
    console.error(`[BSD API] 获取${type}排名失败:`, error.message);
    return [];
  }
}

// 获取球员详情
async function getPlayerDetail(playerName) {
  try {
    const data = await makeRequest(`/players/?search=${encodeURIComponent(playerName)}`);
    return data.results && data.results[0] ? data.results[0] : null;
  } catch (error) {
    console.error(`[BSD API] 获取球员详情失败 (${playerName}):`, error.message);
    return null;
  }
}

// 获取球员赛季统计（通过球员ID）
async function getPlayerStats(playerId) {
  try {
    if (!playerId) return null;
    const data = await makeRequest(`/players/${playerId}/stats/`);
    return data || null;
  } catch (error) {
    console.error(`[BSD API] 获取球员统计失败 (${playerId}):`, error.message);
    return null;
  }
}

// 获取球员比赛记录
async function getPlayerMatches(playerId, limit = 5) {
  try {
    const data = await makeRequest(`/matches/?player=${playerId}&status=finished`);
    return (data.results || []).slice(0, limit);
  } catch (error) {
    console.error(`[BSD API] 获取球员比赛记录失败 (${playerId}):`, error.message);
    return [];
  }
}

// 获取实时比分
async function getLiveScores() {
  try {
    const data = await makeRequest('/live/');
    return data.results || [];
  } catch (error) {
    console.error('[BSD API] 获取实时比分失败:', error.message);
    return [];
  }
}

module.exports = {
  getRankings,
  getPlayerDetail,
  getPlayerStats,
  getPlayerMatches,
  getLiveScores
};
