import { PrismaClient, CustomerLevel, FollowupStatus, ContentPostStatus, TaskStatus, TaskType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.task.deleteMany();
  await prisma.quotationItem.deleteMany();
  await prisma.quotation.deleteMany();
  await prisma.customerFollowup.deleteMany();
  await prisma.contentPost.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: '张经理',
      email: 'admin@huamaotrade.cn',
      role: 'admin',
    },
  });

  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        companyName: '深圳市华启采购有限公司',
        contactName: '李晨曦',
        country: '中国',
        phone: '+86-755-8888-1001',
        email: 'lichenxi@hq-buying.cn',
        platformSource: '阿里国际站',
        mainProducts: '厨房小家电与礼赠渠道',
        customerLevel: CustomerLevel.A,
        followupStatus: FollowupStatus.NEGOTIATING,
        tags: ['重点客户', 'OEM', '高复购潜力'],
        notes: '关注高颜值外观、礼盒包装和春节前交付节奏，要求先出中英双语报价。',
      },
    }),
    prisma.customer.create({
      data: {
        companyName: '杭州拓海跨境供应链有限公司',
        contactName: '周雅楠',
        country: '中国',
        phone: '+86-571-6666-2388',
        email: 'zhouyanan@tuohai-supply.cn',
        platformSource: '官网询盘',
        mainProducts: '家居收纳与跨境电商爆品',
        customerLevel: CustomerLevel.B,
        followupStatus: FollowupStatus.CONTACTED,
        tags: ['跨境电商', '现货优先'],
        notes: '希望快速拿样并评估 FBA 头程方案，需要确认现货库存与贴标服务。',
      },
    }),
    prisma.customer.create({
      data: {
        companyName: '宁波远帆进出口有限公司',
        contactName: '王志远',
        country: '中国',
        phone: '+86-574-7777-2299',
        email: 'wangzhiyuan@yuanfan-export.cn',
        platformSource: 'LinkedIn 私信',
        mainProducts: '便携搅拌杯与生活电器出口',
        customerLevel: CustomerLevel.B,
        followupStatus: FollowupStatus.QUOTED,
        tags: ['出口代理', '证书敏感'],
        notes: '已索取 CE 资料、彩盒刀模和最新实拍图，等待最终确认目标订单量。',
      },
    }),
  ]);

  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: '便携榨汁杯 Pro',
        model: 'PB-220',
        specification: '380ml 容量，Type-C 充电，6 叶精钢刀头，适合礼品与跨境零售',
        moq: '300 台',
        price: 12.5,
        packaging: '彩盒 + 外箱',
        leadTime: '20-25 天',
        notes: '可提供 CE/FCC 资料，支持机身丝印 Logo 与定制包装',
      },
    }),
    prisma.product.create({
      data: {
        name: '真空收纳袋五件套',
        model: 'VSB-05',
        specification: '5 个混装规格，配手泵，适合家居收纳与促销赠品',
        moq: '500 套',
        price: 4.8,
        packaging: 'PE 袋 + 彩卡',
        leadTime: '15-18 天',
        notes: '支持贴牌、条码贴标和跨境平台组合套装',
      },
    }),
    prisma.product.create({
      data: {
        name: '智能电热水壶 1.8L',
        model: 'EKS-18',
        specification: '1.8L 容量，304 不锈钢内胆，支持英规/欧规插头方案',
        moq: '200 台',
        price: 16.9,
        packaging: '礼盒包装',
        leadTime: '25-30 天',
        notes: '可选 Strix 温控，适合商超礼赠与出口分销',
      },
    }),
  ]);

  const followup1 = await prisma.customerFollowup.create({
    data: {
      customerId: customers[0].id,
      occurredAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      communicationVia: '微信',
      summary: '已确认便携榨汁杯丝印位置，客户要求补一版中英双语报价并拆分打样费。',
      nextFollowupAt: new Date(Date.now() + 1000 * 60 * 60 * 12),
    },
  });

  const followup2 = await prisma.customerFollowup.create({
    data: {
      customerId: customers[1].id,
      occurredAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      communicationVia: '邮件',
      summary: '已发送家居收纳产品目录，并追问首单目标数量、FBA 仓点与贴标要求。',
      nextFollowupAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
  });

  const followup3 = await prisma.customerFollowup.create({
    data: {
      customerId: customers[2].id,
      occurredAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
      communicationVia: '电话',
      summary: '客户确认便携榨汁杯方案可推进，待补充 CE 证书扫描件和彩盒展开图后内部立项。',
      nextFollowupAt: new Date(Date.now() + 1000 * 60 * 60 * 18),
    },
  });

  const quotation = await prisma.quotation.create({
    data: {
      quotationNo: 'QT-20260420-001',
      customerId: customers[2].id,
      userId: admin.id,
      currency: 'USD',
      validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24 * 15),
      introMessage: '王总您好，以下是便携榨汁杯项目的最新报价，请您审阅。',
      emailBody:
        '王总您好，\n\n感谢您对我司便携榨汁杯项目的关注，附件为最新报价方案。当前报价已包含基础彩盒包装，并预留 OEM 丝印方案。我们可同步提供 CE/FCC 资料、实拍图及样品安排建议。烦请您确认目标数量、出货港口及是否需要代理验货服务。\n\n此致\n张经理',
      terms: 'FOB 宁波；30% 订金，70% 出货前付清；常规交期 20-25 天。',
      items: {
        create: [
          {
            productId: products[0].id,
            quantity: 500,
            unitPrice: 11.8,
            remark: '含机身单色丝印 Logo',
          },
          {
            productId: products[2].id,
            quantity: 200,
            unitPrice: 16.2,
            remark: '作为组合推荐款，便于提升客单价',
          },
        ],
      },
    },
  });

  await prisma.contentPost.create({
    data: {
      title: '便携榨汁杯春季上新推广',
      productFocus: products[0].name,
      audience: '经销商、跨境卖家与礼赠渠道采购',
      brief: '突出便携、健康生活方式和 OEM 定制能力，适合中文业务后台演示。',
      facebookCopy:
        '春季上新推荐：便携榨汁杯 Pro，小体积、高颜值、支持 OEM 丝印和定制彩盒，适合经销商铺货与跨境渠道测试。欢迎联系获取阶梯报价和快速打样方案。',
      instagramCopy:
        '轻松随行，鲜榨即饮。便携榨汁杯 Pro 兼顾颜值与实用，支持 Logo 定制与礼盒升级，适合礼赠、零售与跨境销售。#便携榨汁杯 #小家电 #OEM定制 #外贸选品',
      xCopy:
        '便携榨汁杯 Pro 已开放渠道合作：Type-C 充电、380ml 容量、支持 OEM 包装和出口资料配套，欢迎咨询样品与批量报价。',
      status: ContentPostStatus.READY,
      userId: admin.id,
      apiPayload: {
        facebook: { endpoint: '/api/integrations/facebook/publish', enabled: false },
        instagram: { endpoint: '/api/integrations/instagram/publish', enabled: false },
        x: { endpoint: '/api/integrations/x/publish', enabled: false },
      },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: '跟进杭州拓海确认首单目标数量',
        description: '客户收到目录后尚未确认首单箱数，需要继续推进 FBA 需求。',
        dueAt: new Date(Date.now() - 1000 * 60 * 60),
        status: TaskStatus.TODO,
        type: TaskType.FOLLOWUP,
        customerId: customers[1].id,
        followupId: followup2.id,
        userId: admin.id,
      },
      {
        title: '联系深圳华启确认新版报价与打样费',
        description: '发送更新后的中英双语报价单，并同步确认 Logo 打样周期。',
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 8),
        status: TaskStatus.TODO,
        type: TaskType.QUOTATION,
        customerId: customers[0].id,
        followupId: followup1.id,
        userId: admin.id,
      },
      {
        title: '检查远帆报价有效期与证书附件',
        description: '当前报价 15 天后到期，需补发 CE 扫描件与彩盒展开图。',
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10),
        status: TaskStatus.TODO,
        type: TaskType.QUOTATION,
        customerId: customers[2].id,
        quotationId: quotation.id,
        userId: admin.id,
      },
      {
        title: '安排便携榨汁杯中文卖点内容排期',
        description: '将已生成的春季上新内容同步给运营同事，确认发布时间。',
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
        status: TaskStatus.TODO,
        type: TaskType.CONTENT,
        customerId: customers[2].id,
        followupId: followup3.id,
        userId: admin.id,
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
