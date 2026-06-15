// 数据初始化脚本 - 将现有数据导入到 MongoDB

const mongoose = require('mongoose');
require('dotenv').config();
const { Racket } = require('../models');

// 前端数据（需要保持一致结构）
const initialData = [
  {
    seriesName: "Pro Staff",
    brand: "Wilson",
    description: "传奇的Pro Staff系列，采用先进的碳纤维编织技术，提供卓越的控球性能和手感。适合追求精准控制的进阶选手。",
    playStyle: "控球型",
    playerType: "进阶/专业",
    relatedPlayers: [
      { name: "罗杰·费德勒", avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=200" },
      { name: "格里戈尔·迪米特洛夫", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" }
    ],
    heat: 9856,
    versions: {
      "2023": {
        year: 2023,
        name: "Pro Staff 97 v14",
        image: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800",
        price: "¥1,999",
        models: [
          {
            modelName: "97",
            headSize: "97 sq in",
            weight: "315g",
            balance: "31cm",
            stringPattern: "16x19",
            stiffness: "66 RA",
            swingweight: "328"
          },
          {
            modelName: "97L",
            headSize: "97 sq in",
            weight: "290g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "66 RA",
            swingweight: "315"
          },
          {
            modelName: "97UL",
            headSize: "97 sq in",
            weight: "270g",
            balance: "33cm",
            stringPattern: "16x19",
            stiffness: "66 RA",
            swingweight: "305"
          }
        ],
        features: ["碳纤维编织技术", "经典薄框设计", "出色控球性能", "专业级手感"]
      },
      "2021": {
        year: 2021,
        name: "Pro Staff 97 v13",
        image: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800",
        price: "¥1,799",
        models: [
          {
            modelName: "97",
            headSize: "97 sq in",
            weight: "315g",
            balance: "31cm",
            stringPattern: "16x19",
            stiffness: "65 RA",
            swingweight: "327"
          },
          {
            modelName: "97L",
            headSize: "97 sq in",
            weight: "290g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "65 RA",
            swingweight: "314"
          }
        ],
        features: ["Braid 45技术", "经典手感", "精准控球"]
      }
    }
  },
  {
    seriesName: "Pure Drive",
    brand: "Babolat",
    description: "Pure Drive系列是全球销量最高的网球拍之一，以其强大的力量和出色的旋转性能著称。",
    playStyle: "力量型",
    playerType: "初中级/进阶",
    relatedPlayers: [
      { name: "卡洛斯·阿尔卡拉斯", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
      { name: "法比奥·弗格尼尼", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200" }
    ],
    heat: 15234,
    versions: {
      "2021": {
        year: 2021,
        name: "Pure Drive 2021",
        image: "https://images.unsplash.com/photo-1599474924187-334a4ae5bd3c?w=800",
        price: "¥1,899",
        models: [
          {
            modelName: "标准版",
            headSize: "100 sq in",
            weight: "300g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "71 RA",
            swingweight: "320"
          },
          {
            modelName: "Tour",
            headSize: "100 sq in",
            weight: "315g",
            balance: "31.5cm",
            stringPattern: "16x19",
            stiffness: "71 RA",
            swingweight: "328"
          },
          {
            modelName: "Lite",
            headSize: "100 sq in",
            weight: "270g",
            balance: "33cm",
            stringPattern: "16x19",
            stiffness: "71 RA",
            swingweight: "308"
          }
        ],
        features: ["FSI Power技术", "Cortex Pure Feel", "强大力量输出", "出色旋转性能"]
      }
    }
  },
  {
    seriesName: "Speed",
    brand: "Head",
    description: "德约科维奇御用系列，Speed在力量和控制之间取得完美平衡。",
    playStyle: "全能型",
    playerType: "进阶/专业",
    relatedPlayers: [
      { name: "诺瓦克·德约科维奇", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200" },
      { name: "马林·西里奇", avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=200" }
    ],
    heat: 12890,
    versions: {
      "2022": {
        year: 2022,
        name: "Speed MP 2022",
        image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800",
        price: "¥1,799",
        models: [
          {
            modelName: "MP",
            headSize: "100 sq in",
            weight: "300g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "64 RA",
            swingweight: "318"
          },
          {
            modelName: "Pro",
            headSize: "100 sq in",
            weight: "310g",
            balance: "31.5cm",
            stringPattern: "18x20",
            stiffness: "64 RA",
            swingweight: "328"
          },
          {
            modelName: "Team",
            headSize: "100 sq in",
            weight: "285g",
            balance: "32.5cm",
            stringPattern: "16x19",
            stiffness: "64 RA",
            swingweight: "310"
          }
        ],
        features: ["Auxetic技术", "Graphene 360+", "速度型设计", "专业级稳定性"]
      }
    }
  },
  {
    seriesName: "Pure Aero",
    brand: "Babolat",
    description: "纳达尔御用战拍，专为上旋打法设计。Aero系列以其独特的空气动力学框型和强大的旋转能力闻名于世。",
    playStyle: "旋转型",
    playerType: "初中级/进阶",
    relatedPlayers: [
      { name: "拉斐尔·纳达尔", avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200" },
      { name: "费利克斯·奥热-阿利亚西姆", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200" }
    ],
    heat: 18652,
    versions: {
      "2023": {
        year: 2023,
        name: "Pure Aero 2023",
        image: "https://images.unsplash.com/photo-1530915365347-e35b749a0381?w=800",
        price: "¥1,999",
        models: [
          {
            modelName: "标准版",
            headSize: "100 sq in",
            weight: "300g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "67 RA",
            swingweight: "324"
          },
          {
            modelName: "Team",
            headSize: "100 sq in",
            weight: "285g",
            balance: "32.5cm",
            stringPattern: "16x19",
            stiffness: "67 RA",
            swingweight: "312"
          },
          {
            modelName: "Lite",
            headSize: "100 sq in",
            weight: "270g",
            balance: "33cm",
            stringPattern: "16x19",
            stiffness: "67 RA",
            swingweight: "305"
          }
        ],
        features: ["Aeromodular框型", "Woofer系统", "极致旋转", "空气动力学设计"]
      }
    }
  },
  {
    seriesName: "Blade",
    brand: "Wilson",
    description: "Blade系列是现代进攻型选手的首选。v8版本采用FortyFive技术，提供更柔软的手感和更精准的控球。",
    playStyle: "进攻型",
    playerType: "进阶/专业",
    relatedPlayers: [
      { name: "斯特凡诺斯·西西帕斯", avatar: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=200" },
      { name: "艾玛·拉杜卡努", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200" }
    ],
    heat: 11234,
    versions: {
      "2022": {
        year: 2022,
        name: "Blade 98 v8",
        image: "https://images.unsplash.com/photo-1617083934555-ac2ef10b7024?w=800",
        price: "¥1,899",
        models: [
          {
            modelName: "98 16x19",
            headSize: "98 sq in",
            weight: "305g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "62 RA",
            swingweight: "326"
          },
          {
            modelName: "98 18x20",
            headSize: "98 sq in",
            weight: "305g",
            balance: "32cm",
            stringPattern: "18x20",
            stiffness: "62 RA",
            swingweight: "328"
          },
          {
            modelName: "98S",
            headSize: "98 sq in",
            weight: "295g",
            balance: "32.5cm",
            stringPattern: "18x16",
            stiffness: "62 RA",
            swingweight: "318"
          }
        ],
        features: ["FortyFive技术", "DirectConnect", "现代进攻型", "柔软手感"]
      }
    }
  },
  {
    seriesName: "Radical",
    brand: "Head",
    description: "Radical系列是全能型选手的理想选择。新款MP在保持出色控球的同时，提供了更好的力量输出。",
    playStyle: "全能型",
    playerType: "进阶",
    relatedPlayers: [
      { name: "安迪·穆雷", avatar: "https://images.unsplash.com/photo-1463430091185-61582044d556?w=200" },
      { name: "迭戈·施瓦茨曼", avatar: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=200" }
    ],
    heat: 9876,
    versions: {
      "2023": {
        year: 2023,
        name: "Radical MP 2023",
        image: "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800",
        price: "¥1,899",
        models: [
          {
            modelName: "MP",
            headSize: "98 sq in",
            weight: "300g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "65 RA",
            swingweight: "322"
          },
          {
            modelName: "Pro",
            headSize: "98 sq in",
            weight: "315g",
            balance: "31.5cm",
            stringPattern: "16x19",
            stiffness: "65 RA",
            swingweight: "332"
          },
          {
            modelName: "Team",
            headSize: "102 sq in",
            weight: "280g",
            balance: "33cm",
            stringPattern: "16x19",
            stiffness: "65 RA",
            swingweight: "310"
          }
        ],
        features: ["Auxetic技术", "Graphene Inside", "全能型设计", "出色操控"]
      }
    }
  },
  {
    seriesName: "EZONE",
    brand: "Yonex",
    description: "EZONE系列以其独特的方形拍头和等距线床设计著称，提供更大的甜区和更舒适的击球体验。",
    playStyle: "舒适型",
    playerType: "初中级/进阶",
    relatedPlayers: [
      { name: "卡斯珀·鲁德", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" },
      { name: "贝琳达·本西奇", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200" }
    ],
    heat: 7654,
    versions: {
      "2022": {
        year: 2022,
        name: "EZONE 100 2022",
        image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800",
        price: "¥1,799",
        models: [
          {
            modelName: "100",
            headSize: "100 sq in",
            weight: "300g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "68 RA",
            swingweight: "318"
          },
          {
            modelName: "98",
            headSize: "98 sq in",
            weight: "305g",
            balance: "31.5cm",
            stringPattern: "16x19",
            stiffness: "67 RA",
            swingweight: "324"
          },
          {
            modelName: "100L",
            headSize: "100 sq in",
            weight: "285g",
            balance: "32.5cm",
            stringPattern: "16x19",
            stiffness: "68 RA",
            swingweight: "308"
          }
        ],
        features: ["方形拍头设计", "等距线床", "大甜区", "舒适减震"]
      }
    }
  },
  {
    seriesName: "VCore",
    brand: "Yonex",
    description: "VCore系列专为旋转打法优化，采用Namd技术增强拍框弯曲度，产生更多旋转和力量。",
    playStyle: "旋转型",
    playerType: "进阶/专业",
    relatedPlayers: [
      { name: "丹尼斯·沙波瓦洛夫", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
      { name: "安杰利克·科贝尔", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200" }
    ],
    heat: 8234,
    versions: {
      "2023": {
        year: 2023,
        name: "VCore 98 2023",
        image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800",
        price: "¥1,899",
        models: [
          {
            modelName: "98",
            headSize: "98 sq in",
            weight: "305g",
            balance: "31.5cm",
            stringPattern: "16x19",
            stiffness: "63 RA",
            swingweight: "324"
          },
          {
            modelName: "95",
            headSize: "95 sq in",
            weight: "310g",
            balance: "31cm",
            stringPattern: "16x20",
            stiffness: "63 RA",
            swingweight: "330"
          },
          {
            modelName: "100",
            headSize: "100 sq in",
            weight: "300g",
            balance: "32cm",
            stringPattern: "16x19",
            stiffness: "63 RA",
            swingweight: "318"
          }
        ],
        features: ["Namd技术", "Aero Fin", "旋转型设计", "方形拍头"]
      }
    }
  }
];

// 连接数据库并导入数据
async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tennis_gear');
    console.log('MongoDB 连接成功');

    // 清空现有数据
    await Racket.deleteMany({});
    console.log('清空现有数据');

    // 导入初始数据
    const inserted = await Racket.insertMany(initialData);
    console.log(`成功导入 ${inserted.length} 个球拍系列`);

    inserted.forEach(item => {
      console.log(`  ✓ ${item.brand} ${item.seriesName} - ${Object.keys(item.versions).length} 个年份版本`);
    });

    console.log('\n✅ 数据导入完成！');
    process.exit(0);
  } catch (error) {
    console.error('导入失败:', error);
    process.exit(1);
  }
}

seedDatabase();
