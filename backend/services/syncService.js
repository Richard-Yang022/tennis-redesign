// 加载 .env 文件（如果存在）
try {
  require('dotenv').config();
} catch (e) {
  // dotenv 未安装，忽略
}

const { getRankings } = require('./bsdTennisApi');
const Player = require('../models/Player');

// 中文姓名映射（保留原有映射）
const playerNameMap = {
  'Jannik Sinner': '扬尼克·辛纳',
  'Carlos Alcaraz': '卡洛斯·阿尔卡拉斯',
  'Novak Djokovic': '诺瓦克·德约科维奇',
  'Alexander Zverev': '亚历山大·兹维列夫',
  'Daniil Medvedev': '丹尼尔·梅德韦杰夫',
  'Andrey Rublev': '安德烈·卢布列夫',
  'Casper Ruud': '卡斯珀·鲁德',
  'Hubert Hurkacz': '胡贝特·胡尔卡奇',
  'Grigor Dimitrov': '格里戈尔·迪米特洛夫',
  'Alex de Minaur': '亚历克斯·德米纳尔',
  'Stefanos Tsitsipas': '斯特凡诺斯·西西帕斯',
  'Taylor Fritz': '泰勒·弗里茨',
  'Tommy Paul': '汤米·保罗',
  'Ben Shelton': '本·谢尔顿',
  'Holger Rune': '霍尔格·鲁内',
  'Sebastian Korda': '塞巴斯蒂安·科尔达',
  'Ugo Humbert': '乌戈·安贝尔',
  'Frances Tiafoe': '弗朗西斯·蒂亚福',
  'Karen Khachanov': '卡伦·卡恰诺夫',
  'Alejandro Tabilo': '亚历杭德罗·塔比洛',
  'Adrian Mannarino': '阿德里安·马纳里诺',
  'Tallon Griekspoor': '塔伦·格里科斯普',
  'Sebastian Baez': '塞巴斯蒂安·巴埃斯',
  'Nicolás Jarry': '尼古拉斯·贾里',
  'Francisco Cerundolo': '弗朗西斯科·塞伦多洛',
  'Jordan Thompson': '乔丹·汤普森',
  'Jiri Lehecka': '伊日·莱赫卡',
  'Tomas Martin Etcheverry': '托马斯·马丁·埃切韦里',
  'Mariano Navone': '马里亚诺·纳沃内',
  'Flavio Cobolli': '弗拉维奥·科博利',
  'Gael Monfils': '盖尔·孟菲尔斯',
  'Lorenzo Musetti': '洛伦佐·穆塞蒂',
  'Felix Auger-Aliassime': '费利克斯·奥热-阿利亚西姆',
  'Matteo Arnaldi': '马泰奥·阿纳尔迪',
  'Zhizhen Zhang': '张之臻',
  'Juncheng Shang': '商竣程',
  'Aryna Sabalenka': '阿丽娜·萨巴伦卡',
  'Iga Swiatek': '伊加·斯瓦泰克',
  'Coco Gauff': '可可·高芙',
  'Elena Rybakina': '叶莲娜·莱巴金娜',
  'Jessica Pegula': '杰西卡·佩古拉',
  'Marketa Vondrousova': '马尔凯塔·万卓索娃',
  'Jasmine Paolini': '贾斯敏·保利尼',
  'Zheng Qinwen': '郑钦文',
  'Maria Sakkari': '玛丽亚·萨卡里',
  'Ons Jabeur': '昂斯·贾巴尔',
  'Madison Keys': '麦迪逊·凯斯',
  'Danielle Collins': '丹妮尔·柯林斯',
  'Daria Kasatkina': '达里亚·卡萨特金娜',
  'Barbora Krejcikova': '巴尔博拉·克雷吉茨科娃',
  'Liudmila Samsonova': '柳德米拉·萨姆索诺娃',
  'Jelena Ostapenko': '耶莲娜·奥斯塔彭科',
  'Elina Svitolina': '伊莉娜·斯维托丽娜',
  'Veronika Kudermetova': '维罗妮卡·库德梅托娃',
  'Emma Navarro': '艾玛·纳瓦罗',
  'Ekaterina Alexandrova': '叶卡捷琳娜·亚历山德罗娃',
  'Donna Vekic': '唐娜·维基奇',
  'Caroline Garcia': '卡罗琳·加西亚',
  'Anna Kalinskaya': '安娜·卡林斯卡娅',
  'Elise Mertens': '伊莉丝·梅尔滕斯',
  'Linda Noskova': '琳达·诺斯科娃',
  'Katie Boulter': '凯蒂·博尔特',
  'Sorana Cirstea': '索拉娜·科斯蒂亚',
  'Anastasia Pavlyuchenkova': '阿纳斯塔西娅·帕夫柳琴科娃',
  'Anastasia Potapova': '阿纳斯塔西娅·波塔波娃',
  'Martina Trevisan': '玛蒂娜·特雷维桑',
  'Magdalena Frech': '玛格达莱娜·弗雷希',
  'Leylah Fernandez': '莱拉·费尔南德斯',
  'Mayar Sherif': '玛雅尔·谢里夫',
  'Yue Yuan': '袁悦',
  'Xinyu Wang': '王欣瑜',
  'Xiyu Wang': '王曦雨'
};

// 国家代码映射（2位代码 -> 中文国家名）
const countryMap = {
  'IT': '意大利', 'ES': '西班牙', 'RS': '塞尔维亚', 'DE': '德国',
  'RU': '俄罗斯', 'NO': '挪威', 'PL': '波兰', 'BG': '保加利亚',
  'AU': '澳大利亚', 'GR': '希腊', 'US': '美国', 'FR': '法国',
  'GB': '英国', 'CA': '加拿大', 'AR': '阿根廷', 'CL': '智利',
  'DK': '丹麦', 'NL': '荷兰', 'HR': '克罗地亚', 'CZ': '捷克',
  'BE': '比利时', 'PT': '葡萄牙', 'CH': '瑞士', 'AT': '奥地利',
  'JP': '日本', 'KR': '韩国', 'CN': '中国', 'TN': '突尼斯',
  'KZ': '哈萨克斯坦', 'UA': '乌克兰', 'LV': '拉脱维亚', 'RO': '罗马尼亚',
  'CO': '哥伦比亚', 'BR': '巴西', 'FI': '芬兰', 'SK': '斯洛伐克',
  'BY': '白俄罗斯', 'BA': '波黑', 'UY': '乌拉圭', 'EC': '厄瓜多尔',
  'PE': '秘鲁', 'BO': '玻利维亚', 'VE': '委内瑞拉', 'PY': '巴拉圭',
  'HK': '中国香港', 'TW': '中国台北', 'SE': '瑞典', 'HU': '匈牙利',
  'SI': '斯洛文尼亚', 'ZA': '南非', 'IL': '以色列', 'MX': '墨西哥',
  'IN': '印度', 'PK': '巴基斯坦', 'UZ': '乌兹别克斯坦', 'GE': '格鲁吉亚',
  'MD': '摩尔多瓦', 'LT': '立陶宛', 'EE': '爱沙尼亚', 'IE': '爱尔兰',
  'MC': '摩纳哥', 'LU': '卢森堡', 'EG': '埃及', 'MA': '摩洛哥',
  'DO': '多米尼加', 'TH': '泰国', 'MY': '马来西亚', 'ID': '印度尼西亚',
  'PH': '菲律宾', 'VN': '越南', 'NZ': '新西兰', 'ME': '黑山',
  'MK': '北马其顿', 'AL': '阿尔巴尼亚', 'AM': '亚美尼亚', 'AZ': '阿塞拜疆',
  'SA': '沙特阿拉伯', 'AE': '阿联酋', 'QA': '卡塔尔', 'KW': '科威特',
  'OM': '阿曼', 'BH': '巴林', 'IQ': '伊拉克', 'IR': '伊朗', 'JO': '约旦',
  'LB': '黎巴嫩', 'SY': '叙利亚', 'YE': '也门', 'AF': '阿富汗',
  'BD': '孟加拉国', 'LK': '斯里兰卡', 'NP': '尼泊尔', 'MM': '缅甸',
  'KH': '柬埔寨', 'LA': '老挝', 'BN': '文莱', 'SG': '新加坡',
  'MN': '蒙古', 'FJ': '斐济', 'WS': '萨摩亚', 'TO': '汤加',
  'PG': '巴布亚新几内亚', 'SB': '所罗门群岛', 'VU': '瓦努阿图',
  'NC': '新喀里多尼亚', 'PF': '法属波利尼西亚', 'GU': '关岛',
  'MP': '北马里亚纳群岛', 'AS': '美属萨摩亚', 'CK': '库克群岛',
  'TV': '图瓦卢', 'NR': '瑙鲁', 'KI': '基里巴斯', 'PW': '帕劳',
  'MH': '马绍尔群岛', 'FM': '密克罗尼西亚联邦'
};

// ISO 代码映射（2位代码 -> 2位小写代码，用于flagcdn）
const countryCodeToISO = {
  'IT': 'it', 'ES': 'es', 'RS': 'rs', 'DE': 'de', 'RU': 'ru',
  'NO': 'no', 'PL': 'pl', 'BG': 'bg', 'AU': 'au', 'GR': 'gr',
  'US': 'us', 'FR': 'fr', 'GB': 'gb', 'CA': 'ca', 'AR': 'ar',
  'CL': 'cl', 'DK': 'dk', 'NL': 'nl', 'HR': 'hr', 'CZ': 'cz',
  'BE': 'be', 'PT': 'pt', 'CH': 'ch', 'AT': 'at', 'JP': 'jp',
  'KR': 'kr', 'CN': 'cn', 'TN': 'tn', 'KZ': 'kz', 'UA': 'ua',
  'LV': 'lv', 'RO': 'ro', 'CO': 'co', 'BR': 'br', 'FI': 'fi',
  'SK': 'sk', 'BY': 'by', 'BA': 'ba', 'UY': 'uy', 'EC': 'ec',
  'PE': 'pe', 'BO': 'bo', 'VE': 've', 'PY': 'py', 'HK': 'hk',
  'TW': 'tw', 'SE': 'se', 'HU': 'hu', 'SI': 'si', 'ZA': 'za',
  'IL': 'il', 'MX': 'mx', 'IN': 'in', 'PK': 'pk', 'UZ': 'uz',
  'GE': 'ge', 'MD': 'md', 'LT': 'lt', 'EE': 'ee', 'IE': 'ie',
  'MC': 'mc', 'LU': 'lu', 'EG': 'eg', 'MA': 'ma', 'DO': 'do',
  'TH': 'th', 'MY': 'my', 'ID': 'id', 'PH': 'ph', 'VN': 'vn',
  'NZ': 'nz', 'ME': 'me', 'MK': 'mk', 'AL': 'al', 'AM': 'am',
  'AZ': 'az', 'SA': 'sa', 'AE': 'ae', 'QA': 'qa', 'KW': 'kw',
  'OM': 'om', 'BH': 'bh', 'IQ': 'iq', 'IR': 'ir', 'JO': 'jo',
  'LB': 'lb', 'SY': 'sy', 'YE': 'ye', 'AF': 'af', 'BD': 'bd',
  'LK': 'lk', 'NP': 'np', 'MM': 'mm', 'KH': 'kh', 'LA': 'la',
  'BN': 'bn', 'SG': 'sg', 'MN': 'mn', 'FJ': 'fj', 'WS': 'ws',
  'TO': 'to', 'PG': 'pg', 'SB': 'sb', 'VU': 'vu', 'NC': 'nc',
  'PF': 'pf', 'GU': 'gu', 'MP': 'mp', 'AS': 'as', 'CK': 'ck',
  'TV': 'tv', 'NR': 'nr', 'KI': 'ki', 'PW': 'pw', 'MH': 'mh',
  'FM': 'fm'
};

function getChineseName(name) {
  return playerNameMap[name] || name;
}

function parseWinLoss(wlString) {
  if (!wlString || typeof wlString !== 'string') return { wins: 0, losses: 0 };
  const parts = wlString.split('/');
  return {
    wins: parseInt(parts[0]) || 0,
    losses: parseInt(parts[1]) || 0
  };
}

function calculateWinRate(wins, losses) {
  const total = wins + losses;
  return total > 0 ? Math.round((wins / total) * 100) : 0;
}

// 同步排名数据
async function syncRankings(type = 'ATP') {
  console.log(`开始同步${type}排名数据...`);
  const rankings = await getRankings(type, 100);
  
  if (!rankings || rankings.length === 0) {
    console.log(`未获取到${type}排名数据`);
    return { success: false, message: '未获取到数据' };
  }

  console.log(`[BSD API] 获取到 ${rankings.length} 条${type}数据`);

  let updated = 0;
  let created = 0;
  let withStats = 0;

  for (const item of rankings) {
    try {
      const playerInfo = item.player || {};
      const playerName = playerInfo.name;
      if (!playerName) {
        console.log(`[DEBUG] 跳过无姓名的记录:`, JSON.stringify(item).substring(0, 200));
        continue;
      }

      const chineseName = getChineseName(playerName);
      const countryCode = playerInfo.country_code || playerInfo.country || '';
      const countryName = countryMap[countryCode.toUpperCase()] || countryCode;
      const isoCode = countryCodeToISO[countryCode.toUpperCase()] || countryCode.toLowerCase();

      // 从排名数据中提取赛季统计（如果API提供）
      let winRate = 0;
      let wins = 0;
      let losses = 0;
      let titles = 0;
      let aces = 0;
      let doubleFaults = 0;
      let firstServeWinRate = 0;
      let breakPointConversion = 0;

      // 尝试从 item 中获取赛季统计
      const stats = item.stats || item.season_stats || item.current_ranking || {};
      
      if (stats.wins_losses || stats.win_loss) {
        const wl = parseWinLoss(stats.wins_losses || stats.win_loss);
        wins = wl.wins;
        losses = wl.losses;
        winRate = calculateWinRate(wins, losses);
      }
      
      titles = stats.titles || 0;
      aces = stats.aces || 0;
      doubleFaults = stats.double_faults || 0;
      
      if (stats.first_serve_win) {
        firstServeWinRate = parseInt(stats.first_serve_win.replace('%', '')) || 0;
      }
      if (stats.break_point_conversion) {
        breakPointConversion = parseInt(stats.break_point_conversion.replace('%', '')) || 0;
      }
      
      if (wins > 0 || losses > 0) {
        withStats++;
        console.log(`[DEBUG] ${playerName} 赛季统计: ${wins}-${losses} (${winRate}%)`);
      }

      const playerData = {
        name: chineseName,
        nameEn: playerName,
        nationality: countryName,
        countryCode: countryCode.toUpperCase(),
        countryISOCode: isoCode,
        gender: type === 'ATP' ? 'M' : 'W',
        avatar: playerInfo.image_url || '',
        age: playerInfo.age || 0,
        height: playerInfo.height ? `${playerInfo.height}cm` : '',
        weight: playerInfo.weight ? `${playerInfo.weight}kg` : '',
        plays: playerInfo.plays || '',
        turnedPro: playerInfo.turned_pro || 0,
        currentRanking: parseInt(item.position || item.ranking) || 0,
        points: parseInt(item.points) || 0,
        winRate: winRate,
        wins: wins,
        losses: losses,
        titles: titles,
        aces: aces,
        doubleFaults: doubleFaults,
        firstServeWinRate: firstServeWinRate,
        breakPointConversion: breakPointConversion,
        bsdPlayerId: playerInfo.id || null,
        isChinese: countryCode.toUpperCase() === 'CHN',
        isActive: true
      };

      // 使用 nameEn 和 gender 作为唯一标识，更新或创建球员
      const result = await Player.findOneAndUpdate(
        { nameEn: playerName, gender: type === 'ATP' ? 'M' : 'W' },
        { $set: playerData },
        { upsert: true, new: true }
      );

      if (result.createdAt && result.createdAt.getTime() === result.updatedAt.getTime()) {
        created++;
        console.log(`[DEBUG] 创建新球员: ${playerName}`);
      } else {
        updated++;
        console.log(`[DEBUG] 更新球员: ${playerName}`);
      }
    } catch (error) {
      console.error(`同步球员失败:`, error.message);
    }
  }

  console.log(`${type}同步完成: 新增${created}条, 更新${updated}条, 有赛季统计${withStats}条`);
  return { success: true, created, updated, total: rankings.length, withStats };
}

// 同步所有数据
async function syncAllData() {
  console.log('开始同步所有数据...');
  const atpResult = await syncRankings('ATP');
  const wtaResult = await syncRankings('WTA');
  
  return {
    success: true,
    atp: atpResult,
    wta: wtaResult,
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  syncRankings,
  syncAllData
};
