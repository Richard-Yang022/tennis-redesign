// 测试数据
const testData = `1CHJannik Sinner24ITA13360+10Madrid R64134001435021Carlos Alcaraz22ESP12960`;

console.log('测试数据:', testData.substring(0, 100));

// 尝试不同的正则表达式

// 方案1: 原来的正则
const pattern1 = /(\d+)(CH|NCH)?([A-Za-z\s]+?)(\d{2,3})([A-Z]{2,3})(\d{3,5})/g;
console.log('\n方案1测试:');
let match1;
while ((match1 = pattern1.exec(testData)) !== null) {
  console.log('匹配:', match1[0]);
  console.log('  排名:', match1[1]);
  console.log('  头衔:', match1[2]);
  console.log('  名字:', match1[3]);
  console.log('  年龄:', match1[4]);
  console.log('  国家:', match1[5]);
  console.log('  积分:', match1[6]);
}

// 方案2: 更宽松的匹配
const pattern2 = /(\d+)(CH|NCH)?([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)(\d{2,3})([A-Z]{2,3})(\d{3,5})/g;
console.log('\n方案2测试:');
let match2;
while ((match2 = pattern2.exec(testData)) !== null) {
  console.log('匹配:', match2[0]);
  console.log('  排名:', match2[1]);
  console.log('  名字:', match2[3]);
}

// 方案3: 逐个字符分析
console.log('\n方案3 - 手动解析:');
let i = 0;
while (i < testData.length) {
  // 找数字开头
  if (/\d/.test(testData[i])) {
    let j = i;
    // 读取排名
    while (j < testData.length && /\d/.test(testData[j])) j++;
    const rank = parseInt(testData.substring(i, j));
    
    if (rank > 0 && rank <= 50) {
      console.log(`位置${i}: 找到排名 ${rank}`);
      
      // 跳过可选的 CH/NCH
      if (testData.substring(j, j+2) === 'CH' && testData[j+2] !== 'N') {
        j += 2;
      } else if (testData.substring(j, j+3) === 'NCH') {
        j += 3;
      }
      
      // 读取名字（大写字母开头）
      const nameStart = j;
      while (j < testData.length && /[A-Za-z\s]/.test(testData[j])) j++;
      const name = testData.substring(nameStart, j).trim();
      
      // 读取年龄（2位数字）
      const ageStart = j;
      while (j < testData.length && /\d/.test(testData[j])) j++;
      const age = parseInt(testData.substring(ageStart, j));
      
      // 读取国家代码（2-3位大写字母）
      const countryStart = j;
      while (j < testData.length && /[A-Z]/.test(testData[j])) j++;
      const country = testData.substring(countryStart, j);
      
      // 读取积分（3-5位数字）
      const pointsStart = j;
      while (j < testData.length && /\d/.test(testData[j])) j++;
      const points = parseInt(testData.substring(pointsStart, j));
      
      console.log(`  名字: ${name}, 年龄: ${age}, 国家: ${country}, 积分: ${points}`);
    }
    
    i = j;
  } else {
    i++;
  }
}
