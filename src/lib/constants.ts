export const contentKinds = { PRODUCT: "产品", ARTICLE: "技术文章", SOLUTION: "行业方案", PAGE: "公司页面" } as const;
export type ContentKind = keyof typeof contentKinds;
export const statuses = { NEW: "待受理", REVIEWING: "技术评估中", QUOTED: "已提供方案", CLOSED: "已完成" } as const;
export const publicPath = (kind: string, slug: string) => `/${kind === "PRODUCT" ? "products" : kind === "ARTICLE" ? "resources" : kind === "SOLUTION" ? "solutions" : "company"}/${slug}`;
export const defaultSettings = {
  companyName: "苏州力特海增压科技有限公司",
  shortName: "力特海",
  tagline: "增压设备与压力测试系统",
  heroTitle: "让每一次增压，\n都经得起考验。",
  heroDescription: "从产线气源增压，到零部件耐压、爆破与脉冲试验。为设备制造商、工厂和检测实验室提供增压设备、测试系统及配套选型支持。",
  heroImage: "/images/instrument.webp",
  boosterTitle: "产线气压不足？\n从用气点增压。",
  boosterDescription: "提供现有气源压力、设备所需压力和耗气量，我们协助您核对空气增压泵及储气配套方案。",
  boosterImage: "/images/pressure-line.webp",
  testingTitle: "从耐压到爆破，\n验证部件性能。",
  testingDescription: "针对软管、管路与汽车零部件，根据测试介质、目标压力和试验要求，选配耐压、爆破与脉冲试验系统。",
  testingImage: "/images/test-bench.webp",
  phone: "0512-66058222",
  mobile: "13814853000",
  email: "1185356749@qq.com",
  address: "苏州市吴中区金枫南路198号",
  icp: "苏ICP备14016905号",
  contactName: "胡经理",
  about: "苏州力特海增压科技有限公司从事空气增压泵、压力试验台、爆破试验台及空气增压系统的研发与生产，同时提供超高压手动泵、软管、压力表、阀件及工具。根据客户工况，设计和制造非标或常规试验台，服务于造船、石油化工、电力、航空、铁路等行业。",
  service: "提供增压设备选型、压力测试系统工况沟通、非标试验台需求评估，以及设备使用与售后咨询。请在咨询中说明介质、入口压力、目标压力、流量和测试对象，便于技术人员核对方案。"
};
export type SiteSettings = typeof defaultSettings;
