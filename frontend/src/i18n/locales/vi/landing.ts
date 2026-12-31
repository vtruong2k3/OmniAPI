export default {
  batchImageGuide: {
    title: 'Tạo ảnh hàng loạt',
    description: 'Gửi nhiều prompt trong một tác vụ và tải xuống các ảnh đã tạo khi hoàn tất'
  },
  // Home Page
  home: {
    viewOnGithub: 'Xem trên GitHub',
    viewDocs: 'Xem tài liệu',
    docs: 'Tài liệu',
    switchToLight: 'Chuyển sang giao diện sáng',
    switchToDark: 'Chuyển sang giao diện tối',
    dashboard: 'Tổng quan',
    login: 'Đăng nhập',
    getStarted: 'Bắt đầu ngay',
    goToDashboard: 'Vào trang tổng quan',
    // User-focused value proposition
    heroSubtitle: 'Một khóa, mọi mô hình AI',
    heroDescription: 'Không cần quản lý nhiều gói thuê bao. Truy cập Claude, GPT, Gemini và nhiều hơn nữa chỉ với một khóa API duy nhất',
    tags: {
      subscriptionToApi: 'Gói thuê bao sang API',
      stickySession: 'Duy trì phiên',
      realtimeBilling: 'Trả theo mức dùng'
    },
    // Pain points section
    painPoints: {
      title: 'Bạn có gặp những vấn đề này?',
      items: {
        expensive: {
          title: 'Chi phí thuê bao cao',
          desc: 'Trả tiền cho nhiều gói thuê bao AI khiến chi phí hàng tháng ngày càng tăng'
        },
        complex: {
          title: 'Quản lý tài khoản rối rắm',
          desc: 'Tài khoản và khóa API nằm rải rác trên nhiều nền tảng khác nhau'
        },
        unstable: {
          title: 'Dịch vụ gián đoạn',
          desc: 'Tài khoản đơn lẻ dễ chạm giới hạn tốc độ, làm gián đoạn công việc'
        },
        noControl: {
          title: 'Không kiểm soát được mức dùng',
          desc: 'Không theo dõi được chi phí và không thể giới hạn mức dùng của thành viên trong nhóm'
        }
      }
    },
    // Solutions section
    solutions: {
      title: 'Chúng tôi giải quyết giúp bạn',
      subtitle: 'Ba bước đơn giản để sử dụng AI không lo nghĩ'
    },
    features: {
      unifiedGateway: 'Truy cập một chạm',
      unifiedGatewayDesc: 'Chỉ cần một khóa API để gọi mọi mô hình AI đã kết nối, không cần đăng ký riêng lẻ.',
      multiAccount: 'Luôn ổn định',
      multiAccountDesc: 'Định tuyến thông minh qua nhiều tài khoản upstream với cơ chế tự động failover. Tạm biệt lỗi thường gặp.',
      balanceQuota: 'Dùng bao nhiêu trả bấy nhiêu',
      balanceQuotaDesc: 'Tính phí theo mức dùng thực tế với hạn mức tùy chỉnh. Minh bạch hoàn toàn mức tiêu thụ của cả nhóm.'
    },
    // Comparison section
    comparison: {
      title: 'Vì sao chọn chúng tôi?',
      headers: {
        feature: 'Tiêu chí',
        official: 'Gói thuê bao chính thức',
        us: 'Nền tảng của chúng tôi'
      },
      items: {
        pricing: {
          feature: 'Cách tính phí',
          official: 'Phí cố định hàng tháng, không dùng hết vẫn phải trả',
          us: 'Chỉ trả theo mức thực dùng'
        },
        models: {
          feature: 'Lựa chọn mô hình',
          official: 'Chỉ một nhà cung cấp duy nhất',
          us: 'Chuyển đổi linh hoạt giữa nhiều mô hình'
        },
        management: {
          feature: 'Quản lý tài khoản',
          official: 'Quản lý riêng từng dịch vụ',
          us: 'Một khóa thống nhất, một trang tổng quan'
        },
        stability: {
          feature: 'Độ ổn định',
          official: 'Giới hạn tốc độ theo tài khoản đơn lẻ',
          us: 'Nhóm nhiều tài khoản, tự động failover'
        },
        control: {
          feature: 'Kiểm soát mức dùng',
          official: 'Không hỗ trợ',
          us: 'Đặt hạn mức & phân tích chi tiết'
        }
      }
    },
    providers: {
      title: 'Các mô hình AI được hỗ trợ',
      description: 'Một API, nhiều lựa chọn',
      supported: 'Đã hỗ trợ',
      soon: 'Sắp ra mắt',
      claude: 'Claude',
      gemini: 'Gemini',
      antigravity: 'Antigravity',
      more: 'Nhiều hơn'
    },
    // CTA section
    cta: {
      title: 'Sẵn sàng bắt đầu?',
      description: 'Đăng ký ngay để nhận hạn mức dùng thử miễn phí và trải nghiệm truy cập AI liền mạch',
      button: 'Đăng ký miễn phí'
    },
    footer: {
      allRightsReserved: 'Bảo lưu mọi quyền.'
    }
  },

  // Key Usage Query Page
  keyUsage: {
    title: 'Tra cứu mức dùng khóa API',
    subtitle: 'Nhập khóa API của bạn để xem chi phí và trạng thái sử dụng theo thời gian thực',
    placeholder: 'sk-ant-mirror-xxxxxxxxxxxx',
    query: 'Tra cứu',
    querying: 'Đang tra cứu...',
    privacyNote: 'Khóa của bạn chỉ được xử lý cục bộ trên trình duyệt và không được lưu trữ',
    dateRange: 'Khoảng thời gian:',
    dateRangeToday: 'Hôm nay',
    dateRange7d: '7 ngày',
    dateRange30d: '30 ngày',
    dateRange90d: '90 ngày',
    dateRangeCustom: 'Tùy chỉnh',
    apply: 'Áp dụng',
    used: 'Đã dùng',
    detailInfo: 'Thông tin chi tiết',
    tokenStats: 'Thống kê token',
    dailyDetail: 'Chi tiết theo ngày',
    modelStats: 'Thống kê mức dùng theo mô hình',
    // Table headers
    date: 'Ngày',
    model: 'Mô hình',
    requests: 'Yêu cầu',
    inputTokens: 'Token đầu vào',
    outputTokens: 'Token đầu ra',
    cacheCreationTokens: 'Tạo cache',
    cacheReadTokens: 'Đọc cache',
    cacheWriteTokens: 'Ghi cache',
    totalTokens: 'Tổng token',
    cost: 'Chi phí',
    // Status
    quotaMode: 'Chế độ hạn mức khóa',
    walletBalance: 'Số dư ví',
    // Ring card titles
    totalQuota: 'Tổng hạn mức',
    limit5h: 'Giới hạn 5 giờ',
    limitDaily: 'Giới hạn ngày',
    limit7d: 'Giới hạn 7 ngày',
    limitWeekly: 'Giới hạn tuần',
    limitMonthly: 'Giới hạn tháng',
    // Detail rows
    remainingQuota: 'Hạn mức còn lại',
    expiresAt: 'Thời gian hết hạn',
    todayExpires: '(hết hạn hôm nay)',
    daysLeft: '({days} ngày)',
    usedQuota: 'Hạn mức đã dùng',
    resetNow: 'Sắp đặt lại',
    subscriptionType: 'Loại gói thuê bao',
    billingType: 'Hình thức tính phí',
    subscriptionExpires: 'Gói thuê bao hết hạn',
    // Usage stat cells
    todayRequests: 'Yêu cầu hôm nay',
    todayInputTokens: 'Đầu vào hôm nay',
    todayOutputTokens: 'Đầu ra hôm nay',
    todayTokens: 'Token hôm nay',
    todayCacheCreation: 'Tạo cache hôm nay',
    todayCacheRead: 'Đọc cache hôm nay',
    todayCost: 'Chi phí hôm nay',
    rpmTpm: 'RPM / TPM',
    totalRequests: 'Tổng yêu cầu',
    totalInputTokens: 'Tổng đầu vào',
    totalOutputTokens: 'Tổng đầu ra',
    totalTokensLabel: 'Tổng token',
    totalCacheCreation: 'Tổng tạo cache',
    totalCacheRead: 'Tổng đọc cache',
    totalCost: 'Tổng chi phí',
    avgDuration: 'Thời gian TB',
    // Messages
    enterApiKey: 'Vui lòng nhập khóa API',
    querySuccess: 'Tra cứu thành công',
    queryFailed: 'Tra cứu thất bại',
    queryFailedRetry: 'Tra cứu thất bại, vui lòng thử lại sau',
    noDailyUsage: 'Chưa có dữ liệu mức dùng theo ngày',
  },

  // Setup Wizard
  setup: {
    title: 'Thiết lập OmniAPI',
    description: 'Cấu hình hệ thống OmniAPI của bạn',
    database: {
      title: 'Cấu hình cơ sở dữ liệu',
      description: 'Kết nối tới cơ sở dữ liệu PostgreSQL của bạn',
      host: 'Máy chủ',
      port: 'Cổng',
      username: 'Tên người dùng',
      password: 'Mật khẩu',
      databaseName: 'Tên cơ sở dữ liệu',
      sslMode: 'Chế độ SSL',
      passwordPlaceholder: 'Mật khẩu',
      ssl: {
        disable: 'Tắt',
        require: 'Bắt buộc',
        verifyCa: 'Xác minh CA',
        verifyFull: 'Xác minh đầy đủ'
      }
    },
    redis: {
      title: 'Cấu hình Redis',
      description: 'Kết nối tới máy chủ Redis của bạn',
      host: 'Máy chủ',
      port: 'Cổng',
      username: 'Tên người dùng (tùy chọn)',
      password: 'Mật khẩu (tùy chọn)',
      database: 'Cơ sở dữ liệu',
      usernamePlaceholder: 'Để trống nếu dùng người dùng mặc định',
      passwordPlaceholder: 'Mật khẩu',
      enableTls: 'Bật TLS',
      enableTlsHint: 'Sử dụng TLS khi kết nối tới Redis (chứng chỉ CA công khai)'
    },
    admin: {
      title: 'Tài khoản quản trị',
      description: 'Tạo tài khoản quản trị viên của bạn',
      email: 'Email',
      password: 'Mật khẩu',
      confirmPassword: 'Xác nhận mật khẩu',
      passwordPlaceholder: 'Tối thiểu 8 ký tự',
      confirmPasswordPlaceholder: 'Xác nhận mật khẩu',
      passwordMismatch: 'Mật khẩu không khớp'
    },
    ready: {
      title: 'Sẵn sàng cài đặt',
      description: 'Kiểm tra lại cấu hình của bạn và hoàn tất thiết lập',
      database: 'Cơ sở dữ liệu',
      redis: 'Redis',
      adminEmail: 'Email quản trị viên'
    },
    status: {
      testing: 'Đang kiểm tra...',
      success: 'Kết nối thành công',
      testConnection: 'Kiểm tra kết nối',
      installing: 'Đang cài đặt...',
      completeInstallation: 'Hoàn tất cài đặt',
      completed: 'Cài đặt hoàn tất!',
      redirecting: 'Đang chuyển hướng tới trang đăng nhập...',
      restarting: 'Dịch vụ đang khởi động lại, vui lòng chờ...',
      timeout: 'Dịch vụ khởi động lại lâu hơn dự kiến. Vui lòng tải lại trang thủ công.'
    }
  },

  homeV2: {
    nav: {
      routing: 'Định tuyến',
      cache: 'Cache',
      models: 'Mô hình',
      network: 'Mạng lưới',
      integrate: 'Tích hợp',
      pricing: 'Bảng giá',
      dashboard: 'Dashboard',
      login: 'Đăng nhập'
    },
    hero: {
      title: 'Điều phối mọi mô hình AI qua một cổng duy nhất.',
      description: 'Tập trung khóa API, cân bằng tải tài khoản và giữ ngữ cảnh cache xuyên suốt. Bấm vào từng nhà cung cấp bên dưới để xoay trực tiếp tuyến kết nối trên địa cầu.',
      primaryCta: 'Tạo API key',
      dashboardCta: 'Mở Dashboard',
      secondaryCta: 'Xem kiến trúc',
      routesLabel: 'Tuyến trực tiếp từ Hà Nội',
      viewingAll: 'Đang xem tất cả (6)',
      viewAll: 'Xem tất cả (6)'
    },
    routing: {
      imageAlt: 'Lõi chip AI quang học 3D với các luồng dữ liệu hội tụ qua vòng kính OmniAPI',
      title: 'Định tuyến tự động giữa các pool tài khoản.',
      description: 'Gom tài khoản OAuth, API Key và endpoint đa vùng vào một pool chung. Khi chạm 429 hoặc lỗi luồng trước token đầu, hệ thống chuyển sang kênh dự phòng mà client không thấy gián đoạn.',
      poolStatusLabel: 'Trạng thái pool thượng nguồn',
      primaryBtn: 'Kênh chính',
      failoverBtn: 'Thử failover',
      crossRegionBackup: 'Dự phòng chéo vùng',
      statusIsolated: 'Tạm cô lập',
      statusActive: 'Đang nhận',
      statusReady: 'Sẵn sàng',
      statusHandling: 'Đang gánh luồng',
      statusStandby: 'Chờ kích hoạt',
      outcomePrimary: '200 OK · Sticky session & Prompt Cache giữ nguyên trên A-1',
      outcomeFailover: '200 OK · Chuyển mạch sang B-1 trong 27 ms · Không gián đoạn'
    },
    cache: {
      imageAlt: 'Các lớp kính thạch anh mô phỏng bộ nhớ đệm Prompt Cache 3D',
      eyebrow: 'Sticky Session & Prompt Cache',
      titleLine1: 'Lưu giữ ngữ cảnh.',
      titleLine2: 'Cắt giảm tới 80% chi phí.',
      description: 'Các tầng ngữ cảnh lớn luôn được ghim đúng phiên, bảo toàn TTL bộ nhớ đệm 5m / 1h xuyên suốt cả Anthropic, Responses và Chat Completions mà không mất dữ liệu token.',
      contextSizeLabel: 'Kích thước ngữ cảnh / request',
      rangeAria: 'Chọn số lượng tokens ngữ cảnh',
      withoutCache: 'Không cache',
      withOmni: 'Với {siteName}',
      saved: 'Tiết kiệm',
      disclaimer: '* Ước tính minh họa cho 1.000 lượt gọi với tỷ lệ trúng cache 80% trên mô hình 1M context.'
    },
    models: {
      eyebrow: 'Hệ sinh thái mô hình',
      title: 'Lựa chọn chiều sâu theo từng tác vụ.',
      description: 'Kéo ngang, bấm mũi tên hoặc nhấn phím điều hướng để xoay qua các mô hình flagship đang hỗ trợ sẵn.'
    },
    network: {
      imageAlt: 'Đường chân trời mạng lưới AI toàn cầu 3D',
      eyebrow: 'Mạng lưới đa vùng',
      title: 'Luôn chọn đường đi nhanh nhất.',
      description: 'Hỗ trợ triển khai đa vùng, streaming HTTP/SSE, WebSocket Responses và cô lập tài khoản tự động theo sức khỏe upstream.',
      failoverStat: 'Chuyển mạch dự phòng',
      uptimeStat: 'Sẵn sàng vận hành',
      modelsStat: 'Mô hình AI hàng đầu',
      zeroLogStat: 'Bảo mật dữ liệu gốc'
    },
    integrate: {
      title: 'Thay đúng một dòng Base URL.',
      description: 'Giữ nguyên Claude Code, Cursor, Cline, OpenAI SDK hay lệnh cURL hiện tại — chỉ đổi địa chỉ đích và dán khóa API của bạn.',
      endpointLabel: 'Endpoint dùng chung',
      copy: 'Sao chép',
      copied: 'Đã sao chép',
      step1Before: 'Trỏ biến môi trường hoặc',
      step1After: 'về OmniAPI',
      step2Before: 'Dán khóa',
      step2After: 'từ Dashboard',
      step3: 'Gọi Claude, OpenAI, Gemini qua cùng chuẩn REST / SSE',
      statusStreaming: 'Đang stream phản hồi SSE…',
      statusDone: '200 OK · Hoàn tất mô phỏng',
      statusReady: 'Sẵn sàng chạy thử',
      runDemo: 'Chạy thử',
      running: 'Đang chạy…',
      simAuth: '· AUTH   khóa sk-omniapi… hợp lệ  |  sticky-session: đã khóa',
      simRoute: '· ROUTE  Pool A (#02) · TTFT 19ms · cache_read_ratio: 0.82',
      simStreaming: '  200 OK — đang stream token SSE…',
      simReply: '  "Chào bạn — OmniAPI đã kết nối thành công qua luồng quang học ổn định."',
      simDone: '✓ DONE   142 token · 82% trúng prompt cache · failover sẵn sàng',
      claudePrompt: 'Tối ưu pipeline định tuyến streaming SSE',
      pythonGreeting: 'Xin chào OmniAPI!'
    },
    cta: {
      imageAlt: 'Cổng quang học 3D OmniAPI',
      eyebrow: 'Sẵn sàng triển khai',
      title: 'Bắt đầu với {siteName}.',
      description: 'Tạo API Key đầu tiên trong chưa đầy một phút và điều phối toàn bộ mô hình AI của bạn qua một kiến trúc duy nhất.',
      dashboard: 'Vào Dashboard',
      register: 'Tạo tài khoản ngay',
      exploreModels: 'Khám phá Model Plaza'
    },
    footer: {
      apiDocs: 'Tài liệu API'
    },
    atlas: {
      canvasAria: 'Mô hình 3D địa cầu OmniAPI Atlas. Kéo để xoay, Ctrl + cuộn để thu phóng, phím 1 đến 6 chọn nền tảng, phím 0 đặt lại góc nhìn.',
      webglFallback: 'Thiết bị hoặc trình duyệt hiện tại chưa hỗ trợ WebGL 2 để hiển thị mô hình 3D OmniAPI Atlas.',
      defaultOrigin: 'Hà Nội',
      sixRoutes: '6 tuyến AI',
      simulation: 'Mô phỏng',
      toolbarAria: 'Điều khiển Atlas 3D',
      play: 'Tiếp tục',
      pause: 'Tạm dừng',
      autoOrbit: 'Tự xoay địa cầu',
      toggleSecondaryRoutes: 'Hiện hoặc ẩn tuyến phụ',
      secondaryRoutes: 'Tuyến phụ',
      toggleLogos: 'Hiện hoặc ẩn logo',
      aiLogos: 'Logo AI',
      zoomOut: 'Thu nhỏ',
      zoomIn: 'Phóng to',
      resetView: 'Góc mặc định',
      all: 'Tất cả',
      allTooltip: 'Xem tất cả 6 tuyến AI',
      hint: 'Kéo để xoay · Ctrl + cuộn hoặc +/− để thu phóng · Chọn nền tảng để xem tuyến',
      cities: {
        beijing: 'Bắc Kinh',
        hanoi: 'Hà Nội',
        hcm: 'TP. Hồ Chí Minh',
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
      heroDescription: 'Cuộn xuống để xem địa cầu lăn theo và vệ tinh OmniAPI Relay truyền sóng trực tiếp xuống hub Hà Nội.',
      heroSecondaryCta: 'Xem vệ tinh truyền sóng',
      satellite: {
        eyebrow: 'Cổng AI hợp nhất',
        titleLine1: 'Một API Key.',
        titleLine2: 'Kết nối mọi mô hình.',
        description: 'Gom tài khoản Claude, OpenAI, Gemini và DeepSeek về cùng một endpoint — cắm thẳng vào Claude Code, Cursor, Cline hay SDK hiện có.',
        ctaSecondary: 'Xem Prompt Cache 3D',
        pillars: {
          routing: {
            title: 'Điều phối tài khoản tự động',
            desc: 'Khi một tài khoản chạm giới hạn hoặc lỗi tạm thời, yêu cầu tự chuyển sang tài khoản còn hạn mức trong cùng nhóm.'
          },
          cache: {
            title: 'Giữ phiên & tối ưu Prompt Cache',
            desc: 'Sticky session giữ cố định hội thoại dài trên đúng upstream để giảm chi phí token đọc lặp.'
          },
          unified: {
            title: 'Một chuẩn API, quản lý tập trung',
            desc: 'Cấp API Key, theo dõi token và giới hạn chi phí cho Claude Code, Cursor, Cline ngay trên một dashboard.'
          }
        }
      },
      cacheMorph: {
        eyebrow: 'Sticky Session & Prompt Cache',
        cueNext: 'Cuộn xuống để xem tiếp ↓',
        cueReassemble: 'Cuộn xuống để gom lại thành mạng lưới toàn cầu ↓',
        beats: {
          b1: {
            title: 'Giữ cố định một phiên',
            desc: 'Mọi lượt gọi trong cùng cuộc hội thoại được ghim về đúng tài khoản upstream, tránh mất ngữ cảnh giữa chừng.'
          },
          b2: {
            title: 'Tách riêng phần lặp',
            desc: 'System prompt, danh sách công cụ và tài liệu dự án được nhận diện tách biệt với câu hỏi mới nhất của bạn.'
          },
          b3: {
            title: 'Tái sử dụng Prompt Cache',
            desc: 'Bảo toàn TTL 5 phút hoặc 1 giờ trên Anthropic, Responses và Chat Completions để đọc lại ngữ cảnh sẵn có.'
          },
          b4: {
            title: 'Nhanh hơn, tiết kiệm hơn',
            desc: 'Phần token đọc lại từ cache chỉ tốn khoảng 10% giá input gốc — tối ưu rõ rệt cho Claude Code, Cursor và Cline.'
          }
        }
      },
      integrate: {
        titleLine1: 'Thay đúng một dòng',
        titleHighlight: 'Base URL.'
      }
    },
    coverflow: {
      regionAria: 'Danh mục mô hình 3D',
      categories: {
        all: 'Tất cả',
        reasoning: 'Suy luận',
        multimodal: 'Đa phương thức',
        fast: 'Tốc độ cao'
      },
      taglines: {
        claude: 'Tư duy mở rộng (Adaptive Thinking) & lập trình kiến trúc dài hạn với tỷ lệ trúng cache cao.',
        gpt: 'Mô hình flagship hỗ trợ Codex, Responses WebSocket & gói tốc độ Ultra Fast.',
        geminiNeon: 'Đa phương thức tự nhiên, hiểu hình ảnh/video và tích hợp Google Search gốc.',
        deepseek: 'Suy luận minh bạch chuỗi tư duy (CoT) với chi phí trên mỗi triệu token tối ưu.',
        grok: 'Xử lý ngữ cảnh thời gian thực, hỗ trợ tạo ảnh/video & remote compaction.',
        geminiLite: 'Độ trễ cực thấp cho tác vụ gợi ý mã, phân loại và agent phản hồi tức thì.'
      },
      copy: 'Sao chép',
      copied: 'Đã chép',
      prevAria: 'Mô hình trước',
      nextAria: 'Mô hình tiếp theo',
      selectAria: 'Chọn {name}',
      viewAllPricing: 'Xem toàn bộ bảng giá'
    }
  },

  // Common
}
