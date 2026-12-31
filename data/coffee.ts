// 「请工程师喝杯咖啡」的档位与提交约束；展示与校验共用这一份。
export interface CoffeeTier {
  id: string;
  name: string;
  latin: string;
  price: number;
}

export const coffeeTiers: CoffeeTier[] = [
  { id: "nescafe", name: "雀巢速溶", latin: "Nescafé", price: 1 },
  { id: "luckycup", name: "幸运咖", latin: "Lucky Cup", price: 5 },
  { id: "luckin", name: "瑞幸", latin: "Luckin", price: 10 },
  { id: "manner", name: "Manner", latin: "Manner", price: 15 },
];

// 金额单位为元，区间按分为精度校验（1–200 元）
export const coffeeLimits = {
  min: 1,
  max: 200,
  nickname: 20,
  message: 80,
};
