export default {
  batchImageGuide: {
    title: 'Batch Image Generation',
    description: 'Submit multiple prompts in one job and download the generated images when complete'
  },
  // Home Page
  home: {
    viewOnGithub: 'View on GitHub',
    viewDocs: 'View Documentation',
    docs: 'Docs',
    switchToLight: 'Switch to Light Mode',
    switchToDark: 'Switch to Dark Mode',
    dashboard: 'Dashboard',
    login: 'Login',
    getStarted: 'Get Started',
    goToDashboard: 'Go to Dashboard',
    // User-focused value proposition
    heroSubtitle: 'One Key, All AI Models',
    heroDescription: 'No need to manage multiple subscriptions. Access Claude, GPT, Gemini and more with a single API key',
    tags: {
      subscriptionToApi: 'Subscription to API',
      stickySession: 'Session Persistence',
      realtimeBilling: 'Pay As You Go'
    },
    // Pain points section
    painPoints: {
      title: 'Sound Familiar?',
      items: {
        expensive: {
          title: 'High Subscription Costs',
          desc: 'Paying for multiple AI subscriptions that add up every month'
        },
        complex: {
          title: 'Account Chaos',
          desc: 'Managing scattered accounts and API keys across different platforms'
        },
        unstable: {
          title: 'Service Interruptions',
          desc: 'Single accounts hitting rate limits and disrupting your workflow'
        },
        noControl: {
          title: 'No Usage Control',
          desc: "Can't track where your money goes or limit team member usage"
        }
      }
    },
    // Solutions section
    solutions: {
      title: 'We Solve These Problems',
      subtitle: 'Three simple steps to stress-free AI access'
    },
    features: {
      unifiedGateway: 'One-Click Access',
      unifiedGatewayDesc: 'Get a single API key to call all connected AI models. No separate applications needed.',
      multiAccount: 'Always Reliable',
      multiAccountDesc: 'Smart routing across multiple upstream accounts with automatic failover. Say goodbye to errors.',
      balanceQuota: 'Pay What You Use',
      balanceQuotaDesc: 'Usage-based billing with quota limits. Full visibility into team consumption.'
    },
    // Comparison section
    comparison: {
      title: 'Why Choose Us?',
      headers: {
        feature: 'Comparison',
        official: 'Official Subscriptions',
        us: 'Our Platform'
      },
      items: {
        pricing: {
          feature: 'Pricing',
          official: 'Fixed monthly fee, pay even if unused',
          us: 'Pay only for what you use'
        },
        models: {
          feature: 'Model Selection',
          official: 'Single provider only',
          us: 'Switch between models freely'
        },
        management: {
          feature: 'Account Management',
          official: 'Manage each service separately',
          us: 'Unified key, one dashboard'
        },
        stability: {
          feature: 'Stability',
          official: 'Single account rate limits',
          us: 'Multi-account pool, auto-failover'
        },
        control: {
          feature: 'Usage Control',
          official: 'Not available',
          us: 'Quotas & detailed analytics'
        }
      }
    },
    providers: {
      title: 'Supported AI Models',
      description: 'One API, Multiple Choices',
      supported: 'Supported',
      soon: 'Soon',
      claude: 'Claude',
      gemini: 'Gemini',
      antigravity: 'Antigravity',
      more: 'More'
    },
    // CTA section
    cta: {
      title: 'Ready to Get Started?',
      description: 'Sign up now and get free trial credits to experience seamless AI access',
      button: 'Sign Up Free'
    },
    footer: {
      allRightsReserved: 'All rights reserved.'
    }
  },

  // Key Usage Query Page
  keyUsage: {
    title: 'API Key Usage',
    subtitle: 'Enter your API Key to view real-time spending and usage status',
    placeholder: 'sk-ant-mirror-xxxxxxxxxxxx',
    query: 'Query',
    querying: 'Querying...',
    privacyNote: 'Your Key is processed locally in the browser and will not be stored',
    dateRange: 'Date Range:',
    dateRangeToday: 'Today',
    dateRange7d: '7 Days',
    dateRange30d: '30 Days',
    dateRange90d: '90 Days',
    dateRangeCustom: 'Custom',
    apply: 'Apply',
    used: 'Used',
    detailInfo: 'Detail Information',
    tokenStats: 'Token Statistics',
    dailyDetail: 'Daily Detail',
    modelStats: 'Model Usage Statistics',
    // Table headers
    date: 'Date',
    model: 'Model',
    requests: 'Requests',
    inputTokens: 'Input Tokens',
    outputTokens: 'Output Tokens',
    cacheCreationTokens: 'Cache Creation',
    cacheReadTokens: 'Cache Read',
    cacheWriteTokens: 'Cache Write',
    totalTokens: 'Total Tokens',
    cost: 'Cost',
    // Status
    quotaMode: 'Key Quota Mode',
    walletBalance: 'Wallet Balance',
    // Ring card titles
    totalQuota: 'Total Quota',
    limit5h: '5-Hour Limit',
    limitDaily: 'Daily Limit',
    limit7d: '7-Day Limit',
    limitWeekly: 'Weekly Limit',
    limitMonthly: 'Monthly Limit',
    // Detail rows
    remainingQuota: 'Remaining Quota',
    expiresAt: 'Expires At',
    todayExpires: '(expires today)',
    daysLeft: '({days} days)',
    usedQuota: 'Used Quota',
    resetNow: 'Resetting soon',
    subscriptionType: 'Subscription Type',
    billingType: 'Billing Type',
    subscriptionExpires: 'Subscription Expires',
    // Usage stat cells
    todayRequests: 'Today Requests',
    todayInputTokens: 'Today Input',
    todayOutputTokens: 'Today Output',
    todayTokens: 'Today Tokens',
    todayCacheCreation: 'Today Cache Creation',
    todayCacheRead: 'Today Cache Read',
    todayCost: 'Today Cost',
    rpmTpm: 'RPM / TPM',
    totalRequests: 'Total Requests',
    totalInputTokens: 'Total Input',
    totalOutputTokens: 'Total Output',
    totalTokensLabel: 'Total Tokens',
    totalCacheCreation: 'Total Cache Creation',
    totalCacheRead: 'Total Cache Read',
    totalCost: 'Total Cost',
    avgDuration: 'Avg Duration',
    // Messages
    enterApiKey: 'Please enter an API Key',
    querySuccess: 'Query successful',
    queryFailed: 'Query failed',
    queryFailedRetry: 'Query failed, please try again later',
    noDailyUsage: 'No daily usage data',
  },

  // Setup Wizard
  setup: {
    title: 'Sub2API Setup',
    description: 'Configure your Sub2API instance',
    database: {
      title: 'Database Configuration',
      description: 'Connect to your PostgreSQL database',
      host: 'Host',
      port: 'Port',
      username: 'Username',
      password: 'Password',
      databaseName: 'Database Name',
      sslMode: 'SSL Mode',
      passwordPlaceholder: 'Password',
      ssl: {
        disable: 'Disable',
        require: 'Require',
        verifyCa: 'Verify CA',
        verifyFull: 'Verify Full'
      }
    },
    redis: {
      title: 'Redis Configuration',
      description: 'Connect to your Redis server',
      host: 'Host',
      port: 'Port',
      username: 'Username (optional)',
      password: 'Password (optional)',
      database: 'Database',
      usernamePlaceholder: 'Leave empty for default user',
      passwordPlaceholder: 'Password',
      enableTls: 'Enable TLS',
      enableTlsHint: 'Use TLS when connecting to Redis (public CA certs)'
    },
    admin: {
      title: 'Admin Account',
      description: 'Create your administrator account',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      passwordPlaceholder: 'Min 8 characters',
      confirmPasswordPlaceholder: 'Confirm password',
      passwordMismatch: 'Passwords do not match'
    },
    ready: {
      title: 'Ready to Install',
      description: 'Review your configuration and complete setup',
      database: 'Database',
      redis: 'Redis',
      adminEmail: 'Admin Email'
    },
    status: {
      testing: 'Testing...',
      success: 'Connection Successful',
      testConnection: 'Test Connection',
      installing: 'Installing...',
      completeInstallation: 'Complete Installation',
      completed: 'Installation completed!',
      redirecting: 'Redirecting to login page...',
      restarting: 'Service is restarting, please wait...',
      timeout: 'Service restart is taking longer than expected. Please refresh the page manually.'
    }
  },

  homeV2: {
    nav: {
      routing: 'Routing',
      cache: 'Cache',
      models: 'Models',
      network: 'Network',
      integrate: 'Integrate',
      pricing: 'Pricing',
      dashboard: 'Dashboard',
      login: 'Sign in'
    },
    hero: {
      title: 'Orchestrate every AI model through one unified gateway.',
      description: 'Centralize API keys, balance upstream accounts, and preserve prompt cache context. Pick any provider below to rotate its live route on the globe.',
      primaryCta: 'Create API key',
      dashboardCta: 'Open Dashboard',
      secondaryCta: 'Explore architecture',
      routesLabel: 'Direct routes from Hanoi',
      viewingAll: 'Viewing all (6)',
      viewAll: 'View all (6)'
    },
    routing: {
      imageAlt: '3D optical AI processor core with converging glass data streams',
      title: 'Automatic routing across account pools.',
      description: 'Combine OAuth accounts, API keys, and multi-region endpoints into one shared pool. When 429s or pre-token stream failures occur, traffic shifts to a backup channel seamlessly.',
      poolStatusLabel: 'Upstream pool status',
      primaryBtn: 'Primary',
      failoverBtn: 'Simulate failover',
      crossRegionBackup: 'Cross-region backup',
      statusIsolated: 'Isolated',
      statusActive: 'Active',
      statusReady: 'Ready',
      statusHandling: 'Handling traffic',
      statusStandby: 'Standby',
      outcomePrimary: '200 OK · Sticky session & Prompt Cache preserved on A-1',
      outcomeFailover: '200 OK · Failed over to B-1 in 27 ms · Zero drop'
    },
    cache: {
      imageAlt: 'Layered quartz glass plates illustrating 3D Prompt Cache',
      eyebrow: 'Sticky Session & Prompt Cache',
      titleLine1: 'Preserve context.',
      titleLine2: 'Cut costs by up to 80%.',
      description: 'Large context layers stay pinned to the right session, preserving 5m / 1h cache TTL across Anthropic, Responses, and Chat Completions without token loss.',
      contextSizeLabel: 'Context size / request',
      rangeAria: 'Select context token count',
      withoutCache: 'Without cache',
      withOmni: 'With {siteName}',
      saved: 'Savings',
      disclaimer: '* Illustrative estimate for 1,000 requests with an 80% cache hit rate on a 1M context model.'
    },
    models: {
      eyebrow: 'Model ecosystem',
      title: 'Choose the right depth for every task.',
      description: 'Drag horizontally, click the arrows, or press left/right keys to browse supported flagship models.'
    },
    network: {
      imageAlt: 'Global 3D AI network horizon',
      eyebrow: 'Multi-region network',
      title: 'Always take the fastest path.',
      description: 'Built for multi-region deployment, HTTP/SSE streaming, WebSocket Responses, and automatic isolation based on upstream health.',
      failoverStat: 'Failover switchover',
      uptimeStat: 'Operational uptime',
      modelsStat: 'Leading AI models',
      zeroLogStat: 'Origin data privacy'
    },
    integrate: {
      title: 'Change a single Base URL line.',
      description: 'Keep Claude Code, Cursor, Cline, the OpenAI SDK, or cURL as they are — just point the endpoint here and paste your API key.',
      endpointLabel: 'Shared endpoint',
      copy: 'Copy',
      copied: 'Copied',
      step1Before: 'Point your env var or',
      step1After: 'to OmniAPI',
      step2Before: 'Paste the',
      step2After: 'key from Dashboard',
      step3: 'Call Claude, OpenAI, and Gemini over one REST / SSE interface',
      statusStreaming: 'Streaming SSE response…',
      statusDone: '200 OK · Simulation complete',
      statusReady: 'Ready to simulate',
      runDemo: 'Run demo',
      running: 'Running…',
      simAuth: '· AUTH   key sk-omniapi… valid  |  sticky-session: locked',
      simRoute: '· ROUTE  Pool A (#02) · TTFT 19ms · cache_read_ratio: 0.82',
      simStreaming: '  200 OK — streaming SSE tokens…',
      simReply: '  "Hello — OmniAPI connected successfully over a stable optical stream."',
      simDone: '✓ DONE   142 tokens · 82% prompt cache hit · failover ready',
      claudePrompt: 'Optimize the SSE streaming routing pipeline',
      pythonGreeting: 'Hello OmniAPI!'
    },
    cta: {
      imageAlt: '3D OmniAPI optical portal',
      eyebrow: 'Ready to deploy',
      title: 'Start with {siteName}.',
      description: 'Create your first API key in under a minute and orchestrate all your AI models through one unified architecture.',
      dashboard: 'Open Dashboard',
      register: 'Create free account',
      exploreModels: 'Explore Model Plaza'
    },
    footer: {
      apiDocs: 'API Docs'
    },
    atlas: {
      canvasAria: '3D OmniAPI Atlas globe. Drag to rotate, Ctrl + scroll to zoom, keys 1 to 6 select providers, key 0 resets the view.',
      webglFallback: 'Your device or browser does not support WebGL 2 required for the OmniAPI Atlas 3D globe.',
      defaultOrigin: 'Hanoi',
      sixRoutes: '6 AI routes',
      simulation: 'Simulated',
      toolbarAria: 'Atlas 3D controls',
      play: 'Resume',
      pause: 'Pause',
      autoOrbit: 'Auto-orbit globe',
      toggleSecondaryRoutes: 'Show or hide secondary routes',
      secondaryRoutes: 'Secondary routes',
      toggleLogos: 'Show or hide logos',
      aiLogos: 'AI logos',
      zoomOut: 'Zoom out',
      zoomIn: 'Zoom in',
      resetView: 'Reset view',
      all: 'All',
      allTooltip: 'View all 6 AI routes',
      hint: 'Drag to rotate · Ctrl + scroll or +/− to zoom · Select a provider to inspect its route',
      cities: {
        beijing: 'Beijing',
        hanoi: 'Hanoi',
        hcm: 'Ho Chi Minh City',
        delhi: 'Delhi',
        manila: 'Manila',
        tokyo: 'Tokyo',
        dubai: 'Dubai',
        sanFrancisco: 'San Francisco',
        sydney: 'Sydney',
        johannesburg: 'Johannesburg',
        paris: 'Paris'
      }
    },
    demo3: {
      heroDescription: 'Scroll down to follow the globe as the OmniAPI Relay satellite beams directly to the Hanoi hub.',
      heroSecondaryCta: 'See satellite downlink',
      satellite: {
        eyebrow: 'Unified AI Gateway',
        titleLine1: 'One API Key.',
        titleLine2: 'Every model connected.',
        description: 'Pool your Claude, OpenAI, Gemini, and DeepSeek accounts behind one endpoint — plug directly into Claude Code, Cursor, Cline, or your existing SDK.',
        ctaSecondary: 'Explore 3D Prompt Cache',
        pillars: {
          routing: {
            title: 'Automatic account routing',
            desc: 'When an account hits rate limits or transient errors, requests seamlessly move to another healthy account in the same group.'
          },
          cache: {
            title: 'Sticky sessions & Prompt Cache',
            desc: 'Keep long conversations pinned to the same upstream account to cut repeated prompt token costs.'
          },
          unified: {
            title: 'One API standard, centralized control',
            desc: 'Issue API keys, track tokens, and set spend limits for Claude Code, Cursor, and Cline from one dashboard.'
          }
        }
      },
      cacheMorph: {
        eyebrow: 'Sticky Session & Prompt Cache',
        cueNext: 'Scroll to continue ↓',
        cueReassemble: 'Scroll to reassemble into the global network ↓',
        beats: {
          b1: {
            title: 'Pin each conversation',
            desc: 'Every turn in a conversation stays routed to the same upstream account so context is never dropped mid-session.'
          },
          b2: {
            title: 'Separate repeated context',
            desc: 'System prompts, tool schemas, and project docs are cleanly separated from your latest user message.'
          },
          b3: {
            title: 'Reuse Prompt Cache',
            desc: 'Preserve 5-minute or 1-hour cache TTL across Anthropic, Responses, and Chat Completions to read warm context.'
          },
          b4: {
            title: 'Faster, lower-cost replies',
            desc: 'Cached read tokens cost roughly 10% of standard input pricing — delivering noticeable savings in Claude Code, Cursor, and Cline.'
          }
        }
      },
      integrate: {
        titleLine1: 'Change one single',
        titleHighlight: 'Base URL.'
      }
    },
    coverflow: {
      regionAria: '3D model showcase',
      categories: {
        all: 'All',
        reasoning: 'Reasoning',
        multimodal: 'Multimodal',
        fast: 'High speed'
      },
      taglines: {
        claude: 'Adaptive Thinking and long-horizon architecture coding with high cache hit rates.',
        gpt: 'Flagship model supporting Codex, Responses WebSocket, and Ultra Fast service tier.',
        geminiNeon: 'Native multimodal understanding for images/video with built-in Google Search.',
        deepseek: 'Transparent chain-of-thought reasoning with optimized cost per million tokens.',
        grok: 'Realtime context processing with image/video generation and remote compaction.',
        geminiLite: 'Ultra-low latency for code completion, classification, and instant agent replies.'
      },
      copy: 'Copy',
      copied: 'Copied',
      prevAria: 'Previous model',
      nextAria: 'Next model',
      selectAria: 'Select {name}',
      viewAllPricing: 'View full pricing'
    }
  },

  // Common
}
