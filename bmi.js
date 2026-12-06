// BMI·비만도 계산 — 확인일 2026-12-06
// BMI = 체중(kg) / 키(m)^2 (질병관리청 국가건강정보포털 '비만')
// 한국 기준: 대한비만학회(Arch Obes Metab 2022;1(1):1-3) 18.5 미만 저체중, 18.5~22.9 정상, 23~24.9 비만 전단계, 25~29.9 1단계, 30~34.9 2단계, 35 이상 3단계
// WHO 기준: 18.5 미만 저체중, 18.5~24.9 정상, 25~29.9 과체중, 30 이상 비만 / 복부비만: 허리 남 90cm·여 85cm 이상
var KR = [[18.5, '저체중'], [23, '정상'], [25, '비만 전단계'], [30, '1단계 비만'], [35, '2단계 비만'], [Infinity, '3단계 비만']];
var WHO = [[18.5, '저체중'], [25, '정상'], [30, '과체중'], [Infinity, '비만']];
function grade(table, v) { for (var i = 0; i < table.length; i++) if (v < table[i][0]) return table[i][1]; }
function bmi(cm, kg, waist, sex) {
  var m2 = Math.pow(cm / 100, 2), v = Math.round(kg / m2 * 10) / 10; // 화면 숫자와 단계가 어긋나지 않게 표시값(소수 첫째)으로 판정
  var lo = Math.ceil(18.5 * m2 * 10) / 10, hi = Math.floor(22.9 * m2 * 10) / 10;
  return {
    bmi: v, kr: grade(KR, v), who: grade(WHO, v), lo: lo, hi: hi,
    toNormal: kg > hi ? Math.round((kg - hi) * 10) / 10 : kg < lo ? -Math.round((lo - kg) * 10) / 10 : 0, // +면 감량, -면 증량
    abdominal: waist ? waist >= (sex === 'f' ? 85 : 90) : null
  };
}
if (typeof module !== 'undefined') module.exports = { bmi: bmi };

// 검증: node bmi.js
if (typeof require !== 'undefined' && require.main === module) {
  var a = require('assert'), x;
  x = bmi(170, 70); a.strictEqual(x.bmi, 24.2); a.strictEqual(x.kr, '비만 전단계'); a.strictEqual(x.who, '정상');
  a.strictEqual(x.lo, 53.5); a.strictEqual(x.hi, 66.1); a.strictEqual(x.toNormal, 3.9);
  // 코메디닷컴 예시: 183cm·85kg → BMI 25.4, 한국 기준 비만(25 이상)
  x = bmi(183, 85); a.strictEqual(x.bmi, 25.4); a.strictEqual(x.kr, '1단계 비만'); a.strictEqual(x.who, '과체중');
  // 경계값: 18.5 정상, 23.0 비만 전단계, 25.0 1단계, 30.0 2단계, 35.0 3단계 (100cm면 BMI = kg)
  [[18.4, '저체중'], [18.5, '정상'], [22.9, '정상'], [23, '비만 전단계'], [24.9, '비만 전단계'], [25, '1단계 비만'],
   [29.9, '1단계 비만'], [30, '2단계 비만'], [34.9, '2단계 비만'], [35, '3단계 비만']].forEach(function (c) { a.strictEqual(bmi(100, c[0]).kr, c[1], String(c[0])); });
  a.strictEqual(bmi(100, 29.9).who, '과체중'); a.strictEqual(bmi(100, 30).who, '비만');
  // 22.95 → 표시 23.0 → 비만 전단계 (표시값 기준 판정)
  a.strictEqual(bmi(100, 22.95).bmi, 23); a.strictEqual(bmi(100, 22.95).kr, '비만 전단계');
  // 저체중은 증량(음수)
  x = bmi(160, 45); a.strictEqual(x.bmi, 17.6); a.strictEqual(x.kr, '저체중'); a.strictEqual(x.lo, 47.4); a.strictEqual(x.toNormal, -2.4);
  // 복부비만: 남 90, 여 85 이상
  a.strictEqual(bmi(170, 60, 89.9, 'm').abdominal, false); a.strictEqual(bmi(170, 60, 90, 'm').abdominal, true);
  a.strictEqual(bmi(160, 50, 85, 'f').abdominal, true); a.strictEqual(bmi(160, 50, 0, 'f').abdominal, null);
  console.log('ok BMI 검증 통과');
}
