// 「请工程师喝杯咖啡」的档位与提交约束；展示与校验共用这一份。
export interface CoffeeTier {
  id: string;
  name: string;
  latin: string;
  price: number;
}

export const coffeeTiers: CoffeeTier[] = [
  { id: "americano", name: "美式", latin: "Americano", price: 6 },
  { id: "latte", name: "拿铁", latin: "Latte", price: 18 },
  { id: "pourover", name: "手冲", latin: "Pour Over", price: 38 },
];

// 金额单位为元，区间按分为精度校验（1–200 元）
export const coffeeLimits = {
  min: 1,
  max: 200,
  nickname: 20,
  message: 80,
};
