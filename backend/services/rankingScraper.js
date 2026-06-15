const https = require('https');
const Player = require('../models/Player');

const MAX_RANKINGS = 100;

// 国家代码映射
const countryCodeToISO = {
  'USA': 'US', 'ESP': 'ES', 'SRB': 'RS', 'ITA': 'IT', 'GER': 'DE',
  'FRA': 'FR', 'AUS': 'AU', 'GBR': 'GB', 'JPN': 'JP', 'CAN': 'CA',
  'ARG': 'AR', 'CRO': 'HR', 'NOR': 'NO', 'GRE': 'GR', 'DEN': 'DK',
  'BUL': 'BG', 'BEL': 'BE', 'NED': 'NL', 'AUT': 'AT', 'SUI': 'CH',
  'CZE': 'CZ', 'POL': 'PL', 'POR': 'PT', 'FIN': 'FI', 'CHI': 'CL',
  'KAZ': 'KZ', 'URU': 'UY', 'SVK': 'SK', 'CHN': 'CN', 'KOR': 'KR',
  'TPE': 'TW', 'IND': 'IN', 'BRA': 'BR', 'COL': 'CO', 'ECU': 'EC',
  'PER': 'PE', 'RSA': 'ZA', 'TUN': 'TN', 'MAR': 'MA', 'EGY': 'EG',
  'UZB': 'UZ', 'THA': 'TH', 'INA': 'ID', 'MAS': 'MY', 'PHI': 'PH',
  'VIE': 'VN', 'TUR': 'TR', 'ISR': 'IL', 'UKR': 'UA', 'RUS': 'RU',
  'BLR': 'BY', 'ROU': 'RO', 'HUN': 'HU', 'SVN': 'SI', 'SLO': 'SI',
  'LAT': 'LV', 'LTU': 'LT', 'EST': 'EE', 'MDA': 'MD', 'GEO': 'GE',
  'ARM': 'AM', 'AZE': 'AZ', 'BIH': 'BA', 'MNE': 'ME', 'MKD': 'MK',
  'ALB': 'AL', 'LUX': 'LU', 'MLT': 'MT', 'CYP': 'CY', 'ISL': 'IS',
  'IRL': 'IE', 'SCO': 'GB', 'WAL': 'GB', 'NIR': 'GB',
  'MON': 'MC', 'MCO': 'MC', 'MONACO': 'MC', 'PAR': 'PY', 'MEX': 'MX',
  'JAM': 'JM', 'VEN': 'VE', 'BOL': 'BO', 'GUA': 'GT', 'DOM': 'DO',
  'PUR': 'PR', 'CUB': 'CU', 'HON': 'HN', 'SLV': 'SV', 'CRC': 'CR',
  'PAN': 'PA', 'NCA': 'NI', 'TRI': 'TT', 'BAR': 'BB', 'BAH': 'BS',
  'BER': 'BM', 'CAY': 'KY', 'JER': 'JE', 'GIB': 'GI', 'LIE': 'LI',
  'SMR': 'SM', 'MO': 'MO', 'HKG': 'HK', 'NGR': 'NG', 'SEN': 'SN',
  'GHA': 'GH', 'KEN': 'KE', 'ZIM': 'ZW', 'NAM': 'NA', 'BOT': 'BW',
  'MOZ': 'MZ', 'ANG': 'AO', 'CAM': 'CM', 'CIV': 'CI', 'MRI': 'MU',
  'REU': 'RE', 'SWE': 'SE', 'LBN': 'LB', 'JOR': 'JO', 'KSA': 'SA',
  'UAE': 'AE', 'QAT': 'QA', 'KUW': 'KW', 'OMA': 'OM', 'BHR': 'BH',
  'IRQ': 'IQ', 'IRI': 'IR', 'PAK': 'PK', 'BAN': 'BD', 'SRI': 'LK',
  'NEP': 'NP', 'MYA': 'MM', 'CAMB': 'KH', 'LAO': 'LA', 'BRU': 'BN',
  'SGP': 'SG', 'NZL': 'NZ', 'FIJ': 'FJ', 'SAM': 'WS', 'TGA': 'TO',
  'ZAM': 'ZM', 'UGA': 'UG', 'TAN': 'TZ', 'RWA': 'RW', 'ETH': 'ET',
  'SUD': 'SD', 'LIB': 'LY', 'ALG': 'DZ'
};

const countryNameMap = {
  'US': '美国', 'ES': '西班牙', 'RS': '塞尔维亚', 'IT': '意大利', 'DE': '德国',
  'FR': '法国', 'AU': '澳大利亚', 'GB': '英国', 'JP': '日本', 'CA': '加拿大',
  'AR': '阿根廷', 'HR': '克罗地亚', 'NO': '挪威', 'GR': '希腊', 'DK': '丹麦',
  'BG': '保加利亚', 'BE': '比利时', 'NL': '荷兰', 'AT': '奥地利', 'CH': '瑞士',
  'CZ': '捷克', 'PL': '波兰', 'PT': '葡萄牙', 'FI': '芬兰', 'CL': '智利',
  'KZ': '哈萨克斯坦', 'UY': '乌拉圭', 'SK': '斯洛伐克', 'CN': '中国', 'KR': '韩国',
  'TW': '中国台北', 'IN': '印度', 'BR': '巴西', 'CO': '哥伦比亚', 'EC': '厄瓜多尔',
  'PE': '秘鲁', 'ZA': '南非', 'TN': '突尼斯', 'MA': '摩洛哥', 'EG': '埃及',
  'UZ': '乌兹别克斯坦', 'TH': '泰国', 'ID': '印度尼西亚', 'MY': '马来西亚', 'PH': '菲律宾',
  'VN': '越南', 'TR': '土耳其', 'IL': '以色列', 'UA': '乌克兰', 'RU': '俄罗斯',
  'BY': '白俄罗斯', 'RO': '罗马尼亚', 'HU': '匈牙利', 'SI': '斯洛文尼亚', 'LV': '拉脱维亚',
  'LT': '立陶宛', 'EE': '爱沙尼亚', 'MD': '摩尔多瓦', 'GE': '格鲁吉亚', 'AM': '亚美尼亚',
  'AZ': '阿塞拜疆', 'BA': '波黑', 'ME': '黑山', 'MK': '北马其顿', 'AL': '阿尔巴尼亚',
  'LU': '卢森堡', 'MT': '马耳他', 'CY': '塞浦路斯', 'IS': '冰岛', 'IE': '爱尔兰',
  'MC': '摩纳哥', 'PY': '巴拉圭', 'MX': '墨西哥', 'JM': '牙买加', 'VE': '委内瑞拉',
  'BO': '玻利维亚', 'GT': '危地马拉', 'DO': '多米尼加', 'PR': '波多黎各', 'CU': '古巴',
  'HN': '洪都拉斯', 'SV': '萨尔瓦多', 'CR': '哥斯达黎加', 'PA': '巴拿马', 'NI': '尼加拉瓜',
  'TT': '特立尼达和多巴哥', 'BB': '巴巴多斯', 'BS': '巴哈马', 'BM': '百慕大', 'KY': '开曼群岛',
  'JE': '泽西岛', 'GI': '直布罗陀', 'LI': '列支敦士登', 'SM': '圣马力诺', 'MO': '中国澳门',
  'HK': '中国香港', 'NG': '尼日利亚', 'SN': '塞内加尔', 'GH': '加纳', 'KE': '肯尼亚',
  'ZW': '津巴布韦', 'NA': '纳米比亚', 'BW': '博茨瓦纳', 'MZ': '莫桑比克', 'AO': '安哥拉',
  'CM': '喀麦隆', 'CI': '科特迪瓦', 'MU': '毛里求斯', 'RE': '留尼汪', 'SE': '瑞典',
  'LB': '黎巴嫩', 'JO': '约旦', 'SA': '沙特阿拉伯', 'AE': '阿联酋', 'QA': '卡塔尔',
  'KW': '科威特', 'OM': '阿曼', 'BH': '巴林', 'IQ': '伊拉克', 'IR': '伊朗',
  'PK': '巴基斯坦', 'BD': '孟加拉国', 'LK': '斯里兰卡', 'NP': '尼泊尔', 'MM': '缅甸',
  'KH': '柬埔寨', 'LA': '老挝', 'BN': '文莱', 'SG': '新加坡', 'NZ': '新西兰',
  'FJ': '斐济', 'WS': '萨摩亚', 'TO': '汤加', 'ZM': '赞比亚', 'UG': '乌干达',
  'TZ': '坦桑尼亚', 'RW': '卢旺达', 'ET': '埃塞俄比亚', 'SD': '苏丹', 'LY': '利比亚',
  'DZ': '阿尔及利亚'
};

function getCountryISOCode(countryCode3) {
  return countryCodeToISO[countryCode3] || null;
}

const countryMap = (() => {
  const map = {};
  for (const [code3, isoCode] of Object.entries(countryCodeToISO)) {
    map[code3] = countryNameMap[isoCode] || countryCode3;
  }
  return map;
})();

// 导入 BSD API 服务
const { getRankings } = require('./bsdTennisApi');

/**
 * 爬取 ATP 排名 - 使用 BSD API
 */
async function scrapeATPRankings() {
  try {
    console.log('开始爬取ATP排名...');
    console.log('使用数据源: BSD Tennis API');
    
    const rankings = await getRankings('ATP', MAX_RANKINGS);
    
    if (!rankings || rankings.length === 0) {
      console.log('BSD API 返回空数据');
      return [];
    }
    
    console.log(`BSD API 获取到 ${rankings.length} 条ATP数据`);
    
    const players = rankings.map((item, index) => {
      const playerInfo = item.player || {};
      const countryCode = playerInfo.country_code || playerInfo.countryCode || '';
      
      return {
        name: playerInfo.name || '',
        nameEn: playerInfo.name || '',
        nationality: countryMap[countryCode.toUpperCase()] || countryCode || '未知',
        countryCode: countryCode.toUpperCase(),
        gender: 'M',
        avatar: '',
        age: 0,
        height: '',
        weight: '',
        plays: '右手持拍',
        turnedPro: 0,
        currentRanking: parseInt(item.position || item.rank || item.ranking) || (index + 1),
        points: item.points || 0,
        rankChange: 0,
        isChinese: (countryCode.toUpperCase() === 'CHN'),
        isActive: true,
        // BSD API 扩展字段
        winRate: 0,
        wins: 0,
        losses: 0,
        titles: 0,
        aces: 0,
        doubleFaults: 0,
        firstServeWinRate: 0,
        breakPointConversion: 0,
        bsdPlayerId: playerInfo.id || null
      };
    }).filter(p => p.name);
    
    console.log(`ATP解析完成: 共 ${players.length} 条有效数据`);
    return players;
    
  } catch (error) {
    console.error('爬取ATP排名失败:', error.message);
    return [];
  }
}

/**
 * 爬取 WTA 排名 - 使用 BSD API
 */
async function scrapeWTARankings() {
  try {
    console.log('开始爬取WTA排名...');
    console.log('使用数据源: BSD Tennis API');
    
    const rankings = await getRankings('WTA', MAX_RANKINGS);
    
    if (!rankings || rankings.length === 0) {
      console.log('BSD API 返回空数据');
      return [];
    }
    
    console.log(`BSD API 获取到 ${rankings.length} 条WTA数据`);
    
    const players = rankings.map((item, index) => {
      const playerInfo = item.player || {};
      const countryCode = playerInfo.country_code || playerInfo.countryCode || '';
      
      return {
        name: playerInfo.name || '',
        nameEn: playerInfo.name || '',
        nationality: countryMap[countryCode.toUpperCase()] || countryCode || '未知',
        countryCode: countryCode.toUpperCase(),
        gender: 'W',
        avatar: '',
        age: 0,
        height: '',
        weight: '',
        plays: '右手持拍',
        turnedPro: 0,
        currentRanking: item.position || item.rank || (index + 1),
        points: item.points || 0,
        rankChange: 0,
        isChinese: (countryCode.toUpperCase() === 'CHN'),
        isActive: true,
        // BSD API 扩展字段
        winRate: 0,
        wins: 0,
        losses: 0,
        titles: 0,
        aces: 0,
        doubleFaults: 0,
        firstServeWinRate: 0,
        breakPointConversion: 0,
        bsdPlayerId: playerInfo.id || null
      };
    }).filter(p => p.name);
    
    console.log(`WTA解析完成: 共 ${players.length} 条有效数据`);
    return players;
    
  } catch (error) {
    console.error('爬取WTA排名失败:', error.message);
    return [];
  }
}

/**
 * 保存球员数据到数据库
 */
async function savePlayersToDatabase(players) {
  let savedCount = 0;
  let updatedCount = 0;
  
  for (const playerData of players) {
    try {
      const existingPlayer = await Player.findOne({
        name: playerData.name,
        gender: playerData.gender
      });
      
      if (existingPlayer) {
        // 更新现有球员
        await Player.updateOne(
          { _id: existingPlayer._id },
          {
            $set: {
              currentRanking: playerData.currentRanking,
              points: playerData.points,
              nationality: playerData.nationality,
              countryCode: playerData.countryCode,
              isChinese: playerData.isChinese,
              isActive: true,
              updatedAt: new Date()
            }
          }
        );
        updatedCount++;
      } else {
        // 创建新球员
        await Player.create(playerData);
        savedCount++;
      }
    } catch (error) {
      console.error(`保存球员 ${playerData.name} 失败:`, error.message);
    }
  }
  
  return { savedCount, updatedCount };
}

/**
 * 爬取所有排名
 */
async function scrapeAllRankings() {
  try {
    console.log('\n========== 开始爬取所有排名 ==========');
    const startTime = Date.now();
    
    // 爬取 ATP 和 WTA
    const [atpPlayers, wtaPlayers] = await Promise.all([
      scrapeATPRankings(),
      scrapeWTARankings()
    ]);
    
    console.log(`\n爬取完成: ATP ${atpPlayers.length} 条, WTA ${wtaPlayers.length} 条`);
    
    // 保存到数据库
    const atpResult = await savePlayersToDatabase(atpPlayers);
    const wtaResult = await savePlayersToDatabase(wtaPlayers);
    
    const duration = Date.now() - startTime;
    
    console.log(`\n保存结果:`);
    console.log(`  ATP: 新增 ${atpResult.savedCount}, 更新 ${atpResult.updatedCount}`);
    console.log(`  WTA: 新增 ${wtaResult.savedCount}, 更新 ${wtaResult.updatedCount}`);
    console.log(`  耗时: ${duration}ms`);
    console.log('========== 爬取完成 ==========\n');
    
    return {
      success: true,
      atpCount: atpPlayers.length,
      wtaCount: wtaPlayers.length,
      atpSaved: atpResult.savedCount,
      atpUpdated: atpResult.updatedCount,
      wtaSaved: wtaResult.savedCount,
      wtaUpdated: wtaResult.updatedCount,
      totalCount: atpPlayers.length + wtaPlayers.length,
      duration,
      message: `成功爬取 ${atpPlayers.length + wtaPlayers.length} 条数据`
    };
    
  } catch (error) {
    console.error('爬取所有排名失败:', error.message);
    return {
      success: false,
      message: error.message,
      atpCount: 0,
      wtaCount: 0,
      totalCount: 0
    };
  }
}

module.exports = {
  scrapeATPRankings,
  scrapeWTARankings,
  scrapeAllRankings,
  getCountryISOCode,
  countryMap
};
