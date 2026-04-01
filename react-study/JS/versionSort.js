// 给定一个版本号列表从小到大排序 如
const versionList = [
  "1.0.1",
  "0.1",
  "1.3.26",
  "1.0.3.29",
  " 2.1.3",
  "1.0.9.7.25",
];

const sortVersionInfo = () => {
  return (sortList = versionList.sort((a, b) => {
    // 因为Number 无法直接转换字符串小数点数字，会当作数字处理
    const parseA = a.split(".").map(Number);
    const parseB = b.split(".").map(Number);
    const maxLen = Math.max(parseA.length, parseB.length);
    for (let i = 0; i < maxLen; i++) {
      const compareA = parseA[i] || 0;
      const compareB = parseB[i] || 0;
      if (compareA != compareB) return compareA - compareB;
    }
    return 0;
  }));
};
sortVersionInfo();
