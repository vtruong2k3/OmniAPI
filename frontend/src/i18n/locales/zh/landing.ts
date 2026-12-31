export default {
  batchImageGuide: {
    title: '图片批量生成',
    description: '一次提交多条提示词，任务完成后可统一下载图片结果'
  },
  // Home Page
  home: {
    viewOnGithub: '在 GitHub 上查看',
    viewDocs: '查看文档',
    docs: '文档',
    switchToLight: '切换到浅色模式',
    switchToDark: '切换到深色模式',
    dashboard: '控制台',
    login: '登录',
    getStarted: '立即开始',
    goToDashboard: '进入控制台',
    // 新增：面向用户的价值主张
    heroSubtitle: '一个密钥，畅用多个 AI 模型',
    heroDescription: '无需管理多个订阅账号，一站式接入 Claude、GPT、Gemini 等主流 AI 服务',
    tags: {
      subscriptionToApi: '订阅转 API',
      stickySession: '会话保持',
      realtimeBilling: '按量计费'
    },
    // 用户痛点区块
    painPoints: {
      title: '你是否也遇到这些问题？',
      items: {
        expensive: {
          title: '订阅费用高',
          desc: '每个 AI 服务都要单独订阅，每月支出越来越多'
        },
        complex: {
          title: '多账号难管理',
          desc: '不同平台的账号、密钥分散各处，管理起来很麻烦'
        },
        unstable: {
          title: '服务不稳定',
          desc: '单一账号容易触发限制，影响正常使用'
        },
        noControl: {
          title: '用量无法控制',
          desc: '不知道钱花在哪了，也无法限制团队成员的使用'
        }
      }
    },
    // 解决方案区块
    solutions: {
      title: '我们帮你解决',
      subtitle: '简单三步，开始省心使用 AI'
    },
    features: {
      unifiedGateway: '一键接入',
      unifiedGatewayDesc: '获取一个 API 密钥，即可调用所有已接入的 AI 模型，无需分别申请。',
      multiAccount: '稳定可靠',
      multiAccountDesc: '智能调度多个上游账号，自动切换和负载均衡，告别频繁报错。',
      balanceQuota: '用多少付多少',
      balanceQuotaDesc: '按实际使用量计费，支持设置配额上限，团队用量一目了然。'
    },
    // 优势对比
    comparison: {
      title: '为什么选择我们？',
      headers: {
        feature: '对比项',
        official: '官方订阅',
        us: '本平台'
      },
      items: {
        pricing: {
          feature: '付费方式',
          official: '固定月费，用不完也付',
          us: '按量付费，用多少付多少'
        },
        models: {
          feature: '模型选择',
          official: '单一服务商',
          us: '多模型随意切换'
        },
        management: {
          feature: '账号管理',
          official: '每个服务单独管理',
          us: '统一密钥，一站管理'
        },
        stability: {
          feature: '服务稳定性',
          official: '单账号易触发限制',
          us: '多账号池，自动切换'
        },
        control: {
          feature: '用量控制',
          official: '无法限制',
          us: '可设配额、查明细'
        }
      }
    },
    providers: {
      title: '已支持的 AI 模型',
      description: '一个 API，多种选择',
      supported: '已支持',
      soon: '即将推出',
      claude: 'Claude',
      gemini: 'Gemini',
      antigravity: 'Antigravity',
      more: '更多'
    },
    // CTA 区块
    cta: {
      title: '准备好开始了吗？',
      description: '注册即可获得免费试用额度，体验一站式 AI 服务',
      button: '免费注册'
    },
    footer: {
      allRightsReserved: '保留所有权利。'
    }
  },

  // Key Usage Query Page
  keyUsage: {
    title: 'API Key 用量查询',
    subtitle: '输入您的 API Key 以查看实时消费金额与使用状态',
    placeholder: 'sk-ant-mirror-xxxxxxxxxxxx',
    query: '查询',
    querying: '查询中...',
    privacyNote: '您的 Key 仅在浏览器本地处理，不会被存储',
    dateRange: '统计范围:',
    dateRangeToday: '今日',
    dateRange7d: '7 天',
    dateRange30d: '30 天',
    dateRange90d: '90 天',
    dateRangeCustom: '自定义',
    apply: '应用',
    used: '已使用',
    detailInfo: '详细信息',
    tokenStats: 'Token 统计',
    dailyDetail: '按日明细',
    modelStats: '模型用量统计',
    // Table headers
    date: '日期',
    model: '模型',
    requests: '请求数',
    inputTokens: '输入 Tokens',
    outputTokens: '输出 Tokens',
    cacheCreationTokens: '缓存创建',
    cacheReadTokens: '缓存读取',
    cacheWriteTokens: '缓存写入',
    totalTokens: '总 Tokens',
    cost: '费用',
    // Status
    quotaMode: 'Key 限额模式',
    walletBalance: '钱包余额',
    // Ring card titles
    totalQuota: '总额度',
    limit5h: '5 小时限额',
    limitDaily: '日限额',
    limit7d: '7 天限额',
    limitWeekly: '周限额',
    limitMonthly: '月限额',
    // Detail rows
    remainingQuota: '剩余额度',
    expiresAt: '过期时间',
    todayExpires: '(今日到期)',
    daysLeft: '({days} 天)',
    usedQuota: '已用额度',
    resetNow: '即将重置',
    subscriptionType: '订阅类型',
    billingType: '计费方式',
    subscriptionExpires: '订阅到期',
    // Usage stat cells
    todayRequests: '今日请求',
    todayInputTokens: '今日输入',
    todayOutputTokens: '今日输出',
    todayTokens: '今日 Tokens',
    todayCacheCreation: '今日缓存创建',
    todayCacheRead: '今日缓存读取',
    todayCost: '今日费用',
    rpmTpm: 'RPM / TPM',
    totalRequests: '累计请求',
    totalInputTokens: '累计输入',
    totalOutputTokens: '累计输出',
    totalTokensLabel: '累计 Tokens',
    totalCacheCreation: '累计缓存创建',
    totalCacheRead: '累计缓存读取',
    totalCost: '累计费用',
    avgDuration: '平均耗时',
    // Messages
    enterApiKey: '请输入 API Key',
    querySuccess: '查询成功',
    queryFailed: '查询失败',
    queryFailedRetry: '查询失败，请稍后重试',
    noDailyUsage: '暂无按日用量数据',
  },

  // Setup Wizard
  setup: {
    title: 'Sub2API 安装向导',
    description: '配置您的 Sub2API 实例',
    database: {
      title: '数据库配置',
      description: '连接到您的 PostgreSQL 数据库',
      host: '主机',
      port: '端口',
      username: '用户名',
      password: '密码',
      databaseName: '数据库名称',
      sslMode: 'SSL 模式',
      passwordPlaceholder: '密码',
      ssl: {
        disable: '禁用',
        require: '要求',
        verifyCa: '验证 CA',
        verifyFull: '完全验证'
      }
    },
    redis: {
      title: 'Redis 配置',
      description: '连接到您的 Redis 服务器',
      host: '主机',
      port: '端口',
      username: '用户名（可选）',
      password: '密码（可选）',
      database: '数据库',
      usernamePlaceholder: '默认用户留空',
      passwordPlaceholder: '密码',
      enableTls: '启用 TLS',
      enableTlsHint: '连接 Redis 时使用 TLS（公共 CA 证书）'
    },
    admin: {
      title: '管理员账户',
      description: '创建您的管理员账户',
      email: '邮箱',
      password: '密码',
      confirmPassword: '确认密码',
      passwordPlaceholder: '至少 8 个字符',
      confirmPasswordPlaceholder: '确认密码',
      passwordMismatch: '密码不匹配'
    },
    ready: {
      title: '准备安装',
      description: '检查您的配置并完成安装',
      database: '数据库',
      redis: 'Redis',
      adminEmail: '管理员邮箱'
    },
    status: {
      testing: '测试中...',
      success: '连接成功',
      testConnection: '测试连接',
      installing: '安装中...',
      completeInstallation: '完成安装',
      completed: '安装完成！',
      redirecting: '正在跳转到登录页面...',
      restarting: '服务正在重启，请稍候...',
      timeout: '服务重启时间超出预期，请手动刷新页面。'
    }
  },

  homeV2: {
    nav: {
      routing: '路由',
      cache: '缓存',
      models: '模型',
      network: '网络',
      integrate: '集成',
      pricing: '定价',
      dashboard: '控制台',
      login: '登录'
    },
    hero: {
      title: '通过统一网关调度所有 AI 模型。',
      description: '集中管理 API 密钥、均衡多账号负载并持续保留提示词缓存上下文。点击下方提供商即可在地球仪上切换对应线路。',
      primaryCta: '创建 API Key',
      dashboardCta: '打开控制台',
      secondaryCta: '查看架构',
      routesLabel: '来自河内的直连线路',
      viewingAll: '正在查看全部 (6)',
      viewAll: '查看全部 (6)'
    },
    routing: {
      imageAlt: '3D 光学 AI 处理器核心与汇聚玻璃数据流',
      title: '在多个账号池间自动路由。',
      description: '将 OAuth 账号、API 密钥和多区域端点汇入同一资源池。遇到 429 或首 Token 前流中断时，自动切换备用渠道且客户端无感知。',
      poolStatusLabel: '上游资源池状态',
      primaryBtn: '主通道',
      failoverBtn: '模拟切换',
      crossRegionBackup: '跨区域容灾备份',
      statusIsolated: '已隔离',
      statusActive: '接收中',
      statusReady: '就绪',
      statusHandling: '接管流量',
      statusStandby: '待命',
      outcomePrimary: '200 OK · Sticky 会话与 Prompt Cache 保持在 A-1',
      outcomeFailover: '200 OK · 27 ms 内切换至 B-1 · 零中断'
    },
    cache: {
      imageAlt: '多层石英玻璃板展示 3D Prompt Cache',
      eyebrow: 'Sticky Session & Prompt Cache',
      titleLine1: '保留上下文。',
      titleLine2: '最高节省 80% 成本。',
      description: '长上下文始终固定在同一会话中，在 Anthropic、Responses 与 Chat Completions 之间保留 5m / 1h 缓存 TTL。',
      contextSizeLabel: '单次请求上下文大小',
      rangeAria: '选择上下文 token 数量',
      withoutCache: '无缓存',
      withOmni: '使用 {siteName}',
      saved: '节省',
      disclaimer: '* 基于 1M 上下文模型、1,000 次请求与 80% 缓存命中率的示例估算。'
    },
    models: {
      eyebrow: '模型生态',
      title: '按任务选择合适的能力深度。',
      description: '横向拖动、点击箭头或使用方向键浏览当前支持的旗舰模型。'
    },
    network: {
      imageAlt: '全球 3D AI 网络地平线',
      eyebrow: '多区域网络',
      title: '始终选择最快的路径。',
      description: '支持多区域部署、HTTP/SSE 流式传输、WebSocket Responses 与基于上游健康状况的自动隔离。',
      failoverStat: '故障切换耗时',
      uptimeStat: '服务可用性',
      modelsStat: '主流 AI 模型',
      zeroLogStat: '原始数据隐私保护'
    },
    integrate: {
      title: '只需替换一行 Base URL。',
      description: '无需改动 Claude Code、Cursor、Cline、OpenAI SDK 或 cURL 工作流，只需指向此地址并填入 API Key。',
      endpointLabel: '统一端点',
      copy: '复制',
      copied: '已复制',
      step1Before: '将环境变量或',
      step1After: '指向 OmniAPI',
      step2Before: '粘贴控制台生成的',
      step2After: '密钥',
      step3: '通过统一 REST / SSE 接口调用 Claude、OpenAI 与 Gemini',
      statusStreaming: '正在流式输出 SSE 响应…',
      statusDone: '200 OK · 模拟完成',
      statusReady: '准备就绪',
      runDemo: '运行模拟',
      running: '运行中…',
      simAuth: '· AUTH   密钥 sk-omniapi… 有效  |  sticky-session: 已锁定',
      simRoute: '· ROUTE  Pool A (#02) · TTFT 19ms · cache_read_ratio: 0.82',
      simStreaming: '  200 OK — 正在流式传输 SSE token…',
      simReply: '  "你好 — OmniAPI 已通过稳定的光学通道连接成功。"',
      simDone: '✓ DONE   142 token · 82% prompt cache 命中 · 容灾就绪',
      claudePrompt: '优化 SSE 流式路由流水线',
      pythonGreeting: '你好 OmniAPI！'
    },
    cta: {
      imageAlt: '3D OmniAPI 光学传送门',
      eyebrow: '准备部署',
      title: '从 {siteName} 开始。',
      description: '不到一分钟即可创建首个 API Key，在单一架构下统一调度所有 AI 模型。',
      dashboard: '进入控制台',
      register: '立即创建账号',
      exploreModels: '浏览模型广场'
    },
    footer: {
      apiDocs: 'API 文档'
    },
    atlas: {
      canvasAria: '3D OmniAPI Atlas 地球仪。拖动旋转，Ctrl + 滚轮缩放，按 1 至 6 选择提供商，按 0 重置视角。',
      webglFallback: '当前设备或浏览器不支持 WebGL 2，无法显示 OmniAPI Atlas 3D 地球仪。',
      defaultOrigin: '河内',
      sixRoutes: '6 条 AI 线路',
      simulation: '模拟',
      toolbarAria: 'Atlas 3D 控制栏',
      play: '继续',
      pause: '暂停',
      autoOrbit: '自动旋转地球',
      toggleSecondaryRoutes: '显示或隐藏辅助线路',
      secondaryRoutes: '辅助线路',
      toggleLogos: '显示或隐藏徽标',
      aiLogos: 'AI 徽标',
      zoomOut: '缩小',
      zoomIn: '放大',
      resetView: '重置视角',
      all: '全部',
      allTooltip: '查看全部 6 条 AI 线路',
      hint: '拖动旋转 · Ctrl + 滚轮或 +/− 缩放 · 选择提供商查看线路',
      cities: {
        beijing: '北京',
        hanoi: '河内',
        hcm: '胡志明市',
        delhi: '德里',
        manila: '马尼拉',
        tokyo: '东京',
        dubai: '迪拜',
        sanFrancisco: '旧金山',
        sydney: '悉尼',
        johannesburg: '约翰内斯堡',
        paris: '巴黎'
      }
    },
    demo3: {
      heroDescription: '向下滚动，跟随地球仪转动并查看 OmniAPI Relay 卫星向河内节点直连传输。',
      heroSecondaryCta: '查看卫星传输',
      satellite: {
        eyebrow: '统一 AI 网关',
        titleLine1: '一个 API Key。',
        titleLine2: '连接所有模型。',
        description: '将 Claude、OpenAI、Gemini 与 DeepSeek 账号汇聚到同一端点，直接接入 Claude Code、Cursor、Cline 或现有 SDK。',
        ctaSecondary: '查看 3D 提示词缓存',
        pillars: {
          routing: {
            title: '自动账号调度',
            desc: '当某个账号触及限流或出现临时故障时，请求会自动切换至同组中仍有额度的可用账号。'
          },
          cache: {
            title: '会话保持与 Prompt Cache 优化',
            desc: 'Sticky Session 将长对话固定在同一上游账号，显著减少重复输入 token 成本。'
          },
          unified: {
            title: '统一 API 标准与集中管控',
            desc: '在一个控制台为 Claude Code、Cursor 和 Cline 发放 API Key、统计用量并限制开销。'
          }
        }
      },
      cacheMorph: {
        eyebrow: 'Sticky Session & Prompt Cache',
        cueNext: '继续向下滚动 ↓',
        cueReassemble: '向下滚动聚合为全球网络 ↓',
        beats: {
          b1: {
            title: '固定同一会话',
            desc: '同一对话中的所有请求都会固定路由到对应的上游账号，避免中途丢失上下文。'
          },
          b2: {
            title: '拆分重复上下文',
            desc: '系统提示词、工具定义与项目文档会与你的最新提问清晰分离。'
          },
          b3: {
            title: '复用 Prompt Cache',
            desc: '在 Anthropic、Responses 与 Chat Completions 中保留 5 分钟或 1 小时缓存 TTL，直接读取已有上下文。'
          },
          b4: {
            title: '更快响应，更低成本',
            desc: '命中缓存的读取 token 成本约为原始输入的 10%，在 Claude Code、Cursor 和 Cline 中尤为明显。'
          }
        }
      },
      integrate: {
        titleLine1: '只需替换一行',
        titleHighlight: 'Base URL。'
      }
    },
    coverflow: {
      regionAria: '3D 模型展示',
      categories: {
        all: '全部',
        reasoning: '推理',
        multimodal: '多模态',
        fast: '高速'
      },
      taglines: {
        claude: '支持自适应思考与长周期架构编程，缓存命中率高。',
        gpt: '旗舰模型，支持 Codex、Responses WebSocket 与 Ultra Fast 档位。',
        geminiNeon: '原生多模态，理解图像/视频并内置 Google Search。',
        deepseek: '透明思维链推理（CoT），每百万 token 成本更优。',
        grok: '实时上下文处理，支持图像/视频生成与远程压缩。',
        geminiLite: '超低延迟，适合代码补全、分类与即时 Agent 响应。'
      },
      copy: '复制',
      copied: '已复制',
      prevAria: '上一个模型',
      nextAria: '下一个模型',
      selectAria: '选择 {name}',
      viewAllPricing: '查看完整定价'
    }
  },

  // Common
}
