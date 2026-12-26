// 团队成员数据：首页「创始团队」名单与个人主页（mingyanginfo.com/{slug}）共用同一来源
// bio / intro 依据现有职务和研发方向整理，不补充未经核实的个人履历。
export type TeamPerson = {
  name: string;
  latin: string; // 拉丁名（Instrument Serif 斜体装饰用）
  slug: string; // 个人主页路径：/{slug}，如羿德钰 → /ydy
  photo: string; // public/team/拼音.png
  role: string;
  school: string;
  bio: string; // 一句话简介（首页浮窗用）
  intro: string; // 个人主页简介段
};

export const team: TeamPerson[] = [
  {
    name: "周高凡",
    latin: "Zhou Gaofan",
    slug: "zgf",
    photo: "/team/zhou-gaofan.png",
    role: "创始人 · 法人及总经理",
    school: "华侨大学土木工程学院",
    bio: "负责公司整体战略与产品方向，关注技术研发与经营目标的衔接。",
    intro:
      "作为明旸信息创始人、法人及总经理，工作围绕软件供应链安全与教育辅助两条产品线展开，重点关注业务定位、技术能力与产品发展的关系。以清晰的公司发展方向和可持续的研发节奏为目标，推动技术方案逐步转化为面向真实需求的产品。",
  },
  {
    name: "羿德钰",
    latin: "Yi Deyu",
    slug: "ydy",
    photo: "/team/yi-deyu.png",
    role: "财务",
    school: "西安邮电大学计算机学院",
    bio: "负责公司财务管理与运营支持，关注研发投入与经营目标的平衡。",
    intro:
      "在公司经营工作中，重点关注资源投入、财务安排与业务发展节奏之间的关系。围绕产品研发及日常运营的实际需要提供财务支持，以稳健的财务规划为公司持续研发与经营管理提供基础。",
  },
  {
    name: "张明旸",
    latin: "Zhang Mingyang",
    slug: "zmy",
    photo: "/team/zhang-mingyang.svg",
    role: "研发人员",
    school: "西北工业大学动力与能源学院",
    bio: "参与核心产品研发，聚焦人工智能驱动的软件供应链安全检测。",
    intro:
      "研发方向关注如何将人工智能技术应用于软件供应链安全问题，围绕检测能力、工程实现和工具可用性展开工作。重点在于把技术方案转化为面向实际开发场景的检测工具，让软件供应链安全检测更便于理解和使用。",
  },
  {
    name: "刘浩",
    latin: "Liu Hao",
    slug: "lh",
    photo: "/team/liu-hao.png",
    role: "研发人员",
    school: "西安电子科技大学计算机学院",
    bio: "参与核心产品研发，关注系统架构与工程实践。",
    intro:
      "研发工作关注技术方案在实际环境中的落地，重视系统结构、模块协作以及运行的稳定性和效率。从工程实现出发，兼顾产品当前的功能需求与后续迭代、维护的空间，以稳定可用的产品为研发目标。",
  },
  {
    name: "谈宇森",
    latin: "Tan Yusen",
    slug: "tys",
    photo: "/team/tan-yusen.png",
    role: "研发人员",
    school: "西安理工大学水利水电学院",
    bio: "参与核心产品研发，关注产品从设计、实现到上线的工程链路。",
    intro:
      "研发方向重视产品需求与技术实现之间的衔接，关注设计、开发与上线环节的连续性。以产品实际落地为导向，兼顾方案的可实现性与工程质量，让研发过程围绕明确的产品目标展开。",
  },
  {
    name: "欧阳兆秦",
    latin: "Ouyang Zhaoqin",
    slug: "oyzq",
    photo: "/team/ouyang-zhaoqin.png",
    role: "研发人员",
    school: "浙江大学信息与电子工程学院",
    bio: "参与核心产品研发，关注检测引擎、数据服务与供应链透明度。",
    intro:
      "研发方向围绕软件供应链安全检测展开，重点关注检测引擎与数据服务能力之间的配合，以及检测信息如何清晰地呈现和使用。以提升软件供应链信息的可理解性和透明度为目标，推进相关技术能力的工程化。",
  },
  {
    name: "汪桠然",
    latin: "Wang Yaran",
    slug: "wyr",
    photo: "/team/wang-yaran.png",
    role: "产品经理",
    school: "西北大学",
    bio: "负责产品规划与需求设计，关注技术能力如何转化为实际产品。",
    intro:
      "产品工作从真实使用场景出发，关注用户需要解决的问题、产品应提供的能力以及操作体验。在技术能力和用户需求之间梳理产品方向，将研发方案转化为明确的产品形态与设计思路。",
  },
  {
    name: "尹梓旭",
    latin: "Yin Zixu",
    slug: "yzx",
    photo: "/team/yin-zixu.png",
    role: "产品经理",
    school: "陕西师范大学",
    bio: "负责产品规划与需求设计，关注用户场景与产品迭代之间的衔接。",
    intro:
      "产品工作的重点在于理解实际使用中的需求，并将其转化为清晰的产品设计与迭代方向。重视需求表达、功能组织与交付节奏的连贯性，既关注当前产品体验，也兼顾后续持续完善的空间。",
  },
  {
    name: "陈镜宇",
    latin: "Chen Jingyu",
    slug: "cjy",
    photo: "/team/chen-jingyu.png",
    role: "技术顾问",
    school: "西安邮电大学",
    bio: "为公司提供技术方向咨询、架构建议与关键方案评审。",
    intro:
      "作为明旸信息的技术顾问，关注研发中的技术方向、系统架构以及关键方案的合理性。在技术方案的讨论与评审中提供建议，兼顾实现可行性、技术风险和长期维护的考虑，为团队研发决策提供技术视角。",
  },
];
