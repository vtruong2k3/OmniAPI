/** Channel Monitor V2 (user + admin passive monitor UI) */
export default {
  channelMonitorV2: {
    title: 'Giám sát kênh',
    updating: 'Đang cập nhật dữ liệu',
    updatedTo: 'Cập nhật đến {time}',
    partialCoverage: 'Dữ liệu lịch sử một phần',
    bootstrap: {
      title: 'Đang tổng hợp dữ liệu giám sát lịch sử',
      description:
        'Khi bật lần đầu, hệ thống sẽ tổng hợp ngầm dữ liệu cho các khung 90 phút, 24 giờ, 7 ngày và 30 ngày. Tất cả khoảng thời gian sẽ đầy đủ sau khi hoàn tất.',
      progress: 'Hoàn thành {percent}%',
      working: 'Đang tổng hợp ngầm…',
    },
    timeRange: 'Khoảng thời gian',
    clearFilters: 'Đặt lại',
    refreshingFilters: 'Bộ lọc đã thay đổi; đang làm mới ma trận, xu hướng và chi tiết…',
    switchingData: 'Đang chuyển dữ liệu theo bộ lọc…',
    summaryAria: 'Tóm tắt khoảng đã chọn',
    loadFailed: 'Không thể tải giám sát kênh',
    detailLoadFailed: 'Không thể tải chi tiết giám sát kênh',
    otherModels: 'Mô hình khác',
    ignored: 'Đã bỏ qua',
    currentUser: 'Người dùng hiện tại',
    ranges: { '90m': '90m', '24h': '24h', '7d': '7d', '30d': '30d' },
    filters: {
      platform: 'Nền tảng', allPlatforms: 'Tất cả', group: 'Nhóm', allGroups: 'Tất cả', model: 'Mô hình', allModels: 'Tất cả',
      empty: 'Không có tùy chọn', selectedCount: '{count}', labelValue: '{label}: {value}'
    },
    groupBy: {
      label: 'Nhóm theo', platform: 'Nền tảng', platformGroup: 'Nền tảng / Nhóm', platformModel: 'Nền tảng / Mô hình', platformGroupModel: 'Nền tảng / Nhóm / Mô hình'
    },
    trendView: { label: 'Dạng xu hướng', pulse: 'Ma trận ô màu', line: 'Biểu đồ đường' },
    healthMode: { label: 'Hiển thị sức khỏe', overall: 'Tổng thể', success: 'Tỷ lệ lỗi', ttft: 'Token đầu', cache: 'Tỷ lệ cache' },
    tabs: { aria: 'Chiều dữ liệu chi tiết', models: 'Mô hình', errors: 'Nguyên nhân lỗi', users: 'Xếp hạng người dùng' },
    metrics: {
      rpm: 'RPM',
      tpm: 'TPM',
      tps: 'Token/s',
      rpmDetail: 'Số yêu cầu mỗi phút',
      tpmDetail: 'Số token mỗi phút',
      tpsDetail: 'Tính từ TPM ÷ 60',
      errorRate: 'Tỷ lệ lỗi',
      ttft: 'Token đầu',
      ttftP50: 'Token đầu P50',
      durationP50: 'Thời lượng P50',
      cacheRate: 'Tỷ lệ cache',
      cacheDetail: 'Tỷ lệ đọc cache',
      successRate: 'Tỷ lệ thành công',
      successRateValue: 'Tỷ lệ thành công {value}',
      errorRateValue: 'Tỷ lệ lỗi {value}',
      rpmValue: 'RPM {value}',
      tpmValue: 'TPM {value}',
      tpsValue: 'Token/s {value}',
      ttftValue: 'Token đầu {value}',
      durationValue: 'Thời lượng {value}',
      cacheRateValue: 'Tỷ lệ cache {value}',
    },
    table: { platformModel: 'Nền tảng / Mô hình', rank: 'Hạng', user: 'Người dùng' },
    empty: { title: 'Không có dữ liệu để hiển thị', description: 'Thử thay đổi khoảng thời gian hoặc bộ lọc' },
    bucket: { minutes: 'Khoảng {count} phút', hours: 'Khoảng {count} giờ', days: 'Khoảng {count} ngày' },
    matrix: {
      title: 'Xu hướng khả dụng', description: 'Mỗi hàng là một chiều kênh và mỗi ô là một khoảng tổng hợp; di chuột để xem chi tiết', wheelZoom: 'Cuộn chuột trên các ô để phóng to (khung hẹp hơn, ô rộng hơn)', wheelZoomX: 'Cuộn chuột trên các ô để phóng to (khung hẹp hơn, ô rộng hơn)', dimension: 'Chiều kênh', emptyTitle: 'Không có dữ liệu ma trận trong khoảng đã chọn', legendAria: 'Chú giải điểm sức khỏe', bad: 'Kém', good: 'Tốt', healthyLegend: 'Ổn định (≥80)', warningLegend: 'Cần chú ý (50–79)', criticalLegend: 'Nghiêm trọng (<50)', unknownLegend: 'Không có lưu lượng / thiếu mẫu', noTraffic: 'Không có lưu lượng trong khoảng này', noTrafficAt: '{time} · không có lưu lượng', scoreLine: 'Điểm sức khỏe {score}', resetZoom: 'Đặt lại thu phóng'
    },
    chart: {
      title: 'Xu hướng khả dụng', description: 'Xu hướng làm mượt: tỷ lệ lỗi · token đầu P50 · tỷ lệ cache', emptyTitle: 'Không có dữ liệu xu hướng trong khoảng đã chọn', errorLegend: 'Tỷ lệ lỗi (trục trái %)', cacheLegend: 'Tỷ lệ cache (trục trái %)', ttftLegend: 'Token đầu P50 (trục phải)', errorDataset: 'Xu hướng tỷ lệ lỗi %', cacheDataset: 'Xu hướng tỷ lệ cache %', ttftDataset: 'Xu hướng token đầu P50 (ms)', percentAxis: 'Tỷ lệ %', resetZoom: 'Đặt lại thu phóng'
    },
    errorDetail: { http: 'HTTP {code}', upstream: 'Upstream {code}', noMessage: 'Không có thông báo lỗi', empty: 'Chỉ hiển thị tỷ lệ theo phân loại (thông báo mẫu chỉ dành cho quản trị viên)' },
    errorCategories: {
      content_policy: 'Chính sách nội dung', authentication: 'Xác thực', context_limit: 'Giới hạn ngữ cảnh', invalid_request: 'Yêu cầu không hợp lệ', model_unsupported: 'Mô hình không được hỗ trợ', group_access: 'Quyền truy cập nhóm', quota_or_balance: 'Hạn mức hoặc số dư', account_pool_unavailable: 'Nhóm tài khoản không khả dụng', rate_or_capacity: 'Giới hạn tốc độ hoặc dung lượng', timeout: 'Hết thời gian chờ', transport_or_stream: 'Truyền tải hoặc luồng', upstream_forbidden: 'Upstream từ chối', not_found: 'Không tìm thấy', client_cancelled: 'Máy khách đã hủy', upstream_5xx: 'Upstream 5xx', internal: 'Lỗi nội bộ', other: 'Khác'
    },
    rank: {
      gold: 'Hạng 1 vàng',
      silver: 'Hạng 2 bạc',
      bronze: 'Hạng 3 đồng',
      place: 'Hạng {n}',
      unranked: 'Chưa xếp hạng',
    },
    settings: {
      title: 'Cấu hình giám sát dữ liệu V2',
      description:
        'Cấu hình các chiều tổng hợp mức dùng thụ động (nền tảng / mô hình / nhóm) và tần suất làm mới. Màu sắc sức khỏe và chi tiết trên trang /monitor của người dùng hiển thị theo tỷ lệ, RPM và TPM — không hiển thị tổng số yêu cầu tuyệt đối.',
      save: 'Lưu',
      loading: 'Đang tải…',
      loadFailed: 'Không thể tải cấu hình V2',
      saveSuccess: 'Đã lưu cấu hình giám sát V2',
      saveFailed: 'Không thể lưu cấu hình V2',
      modeBanner:
        'Chế độ hệ thống hiện là {mode}. Tổng hợp theo phút của V2 sẽ không chạy; bạn có thể chuẩn bị cấu hình này ngay và nó sẽ có hiệu lực sau khi chuyển sang {modeV2}. Thay đổi chế độ tại Cài đặt hệ thống → Công tắc tính năng.',
      modeClosed: 'Đã tắt giám sát kênh',
      modeV1: 'V1 dò chủ động',
      modeV2: 'V2 giám sát thụ động',
      enableTitle: 'Bật tổng hợp V2',
      enableHint:
        'Áp dụng khi chế độ hệ thống là V2. Tắt mục này chỉ dừng việc tổng hợp của cấu hình này; công tắc chế độ hệ thống vẫn nằm ở Công tắc tính năng.',
      refreshTitle: 'Chu kỳ tổng hợp',
      refreshHint: 'Ảnh hưởng đến độ chi tiết thời gian của ma trận và nhịp làm mới',
      refreshAria: 'Chu kỳ tổng hợp',
      selectPlatform: 'Chọn nền tảng',
      addPlatform: 'Thêm nền tảng',
      platformsTitle: 'Nền tảng và mô hình',
      platformsHint:
        'Để trống = hiển thị toàn bộ tên mô hình thực tế; nếu điền, chỉ các mô hình trong danh sách mới có hàng riêng và phần còn lại gộp vào “Khác”',
      modelsPlaceholder: 'Trống = tất cả mô hình thực tế; hoặc nhập các mô hình phổ biến (phần còn lại → Khác)',
      badgeAllModels: 'Tất cả mô hình',
      badgeOther: '+ Khác',
      groupsTitle: 'Nhóm được giám sát',
      groupsSelected: 'Đã chọn {count} nhóm',
      groupsAll: 'Tất cả nhóm',
      groupsEmpty: 'Không có nhóm khả dụng',
      errorsTitle: 'Phân loại lỗi và bỏ qua',
      errorsHint:
        'Các loại được tích “bỏ qua” sẽ không tính vào tỷ lệ lỗi và điểm sức khỏe, nhưng vẫn hiển thị màu xám trong danh sách lỗi. Các lỗi không khớp sẽ được gộp vào “Khác”.',
      ignoredSummary: 'Đã bỏ qua {ignored} loại · tính vào tỷ lệ lỗi {counted} loại',
      healthTitle: 'Ngưỡng sức khỏe',
      healthHint:
        'Điều chỉnh các mức màu hiển thị cho người dùng và điểm tổng thể. Giá trị mặc định khá nới lỏng để tỷ lệ lỗi nhỏ hoặc cache thấp không lập tức hiển thị là kém ổn định.',
      fields: {
        minimumSample: 'Số mẫu tối thiểu',
        warningError: 'Tỷ lệ lỗi chú ý %',
        criticalError: 'Tỷ lệ lỗi nghiêm trọng %',
        targetTtft: 'TTFT mục tiêu ms',
        warningTtft: 'TTFT chú ý ms',
        criticalTtft: 'TTFT nghiêm trọng ms',
        warningCache: 'Tỷ lệ cache chú ý %',
        criticalCache: 'Tỷ lệ cache nghiêm trọng %',
      },
      namedModelsEmpty: 'Danh sách mô hình theo nền tảng đang trống: mọi tên mô hình thực tế sẽ được hiển thị (không gộp vào “Khác”).',
      namedModelsCount: 'Đang hiển thị {count} chiều mô hình được đặt tên; các mô hình ngoài danh sách sẽ gộp vào “Khác” theo từng nền tảng.',
      userContractTitle: 'Quy ước hiển thị cho người dùng',
      userContract: {
        health: 'Trọng số màu sức khỏe: tỷ lệ lỗi 60% + token đầu P50 20% + tỷ lệ cache 20% (có thể cấu hình ngưỡng ở trên)',
        trend: 'Xu hướng có thể chuyển đổi giữa ma trận ô màu và biểu đồ đường (lỗi · cache · token đầu)',
        latency: 'Độ trễ hiển thị AVG · P50 · P90; không hiển thị số lượng yêu cầu / lỗi tuyệt đối',
        models: 'Danh sách mô hình trống sẽ hiển thị tên thực tế và không bao giờ gộp tất cả vào “Khác”',
      },
    },
    admin: {
      descriptionV1:
        'Chế độ hệ thống là V1 dò chủ động: quản lý các mục dò và chạy kiểm tra ngay; tổng hợp V2 không chạy.',
      descriptionV2:
        'Chế độ hệ thống là V2 giám sát thụ động: cấu hình các chiều tổng hợp; dò chủ động V1 không chạy.',
      tabAria: 'Quản lý giám sát',
      tabV2: 'Cấu hình giám sát dữ liệu V2',
      tabV1Active: 'V1 dò chủ động',
      tabV1History: 'Lịch sử V1 (chế độ hiện tại không bật dò)',
    },
  },
}
