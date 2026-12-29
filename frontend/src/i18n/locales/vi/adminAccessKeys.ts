export default {
  "title": "Khóa truy cập quản trị",
  "authorizationHint": "Cấp quyền thao tác trong phạm vi tài nguyên. Các thao tác không được chọn sẽ bị từ chối.",
  "sharedAccountWarning": "Thay đổi trên tài khoản dùng chung sẽ ảnh hưởng đến mọi nhóm liên kết. Quyền toàn cục được áp dụng độc lập với phạm vi nhóm.",
  "secretWarning": "Khóa đầy đủ chỉ hiển thị một lần duy nhất. Hãy sao chép và lưu lại trước khi đóng.",
  "copySecret": "Sao chép khóa",
  "dismissSecret": "Đã lưu, đóng",
  "create": "Tạo khóa quản trị viên",
  "refresh": "Làm mới",
  "loading": "Đang tải khóa và danh sách quyền…",
  "noDescription": "Không có mô tả",
  "never": "Không bao giờ",
  "neverUsed": "Chưa từng sử dụng",
  "summaryLabel": "Tóm tắt cấp quyền",
  "editPermissions": "Chỉnh sửa quyền",
  "disable": "Vô hiệu hóa",
  "enable": "Bật",
  "rotate": "Xoay vòng",
  "revoke": "Thu hồi vĩnh viễn",
  "deleteRecord": "Xóa bản ghi",
  "editTitle": "Chỉnh sửa khóa",
  "createTitle": "Tạo khóa",
  "name": "Tên",
  "description": "Mô tả",
  "expiration": "Thời hạn (giờ địa phương; để trống nếu không giới hạn)",
  "allowedIps": "IP / CIDR được phép (mỗi dòng một mục; để trống để cho phép mọi IP)",
  "enabled": "Bật khóa",
  "allGroups": "Tất cả nhóm, bao gồm nhóm tạo sau này",
  "groups": "Nhóm (chọn nhiều)",
  "includeUngrouped": "Bao gồm tài khoản chưa phân nhóm",
  "accountTypes": "Loại tài khoản (chỉ áp dụng cho thao tác tài khoản; không chọn nghĩa là không có quyền truy cập tài khoản)",
  "platforms": "Nền tảng (chọn nhiều; để trống để cho phép tất cả)",
  "accountOperations": "Các thao tác tài khoản được phép",
  "groupOperations": "Các thao tác nhóm được phép (giới hạn bởi nhóm và nền tảng phía trên)",
  "modelAllowlistHint": "Danh sách mô hình cho phép của nhóm giới hạn các mô hình mà nhóm có thể sử dụng.",
  "removeRule": "Xóa quy tắc",
  "addRule": "Thêm quy tắc tài nguyên",
  "globalPermissions": "Quyền toàn cục (mặc định tắt tất cả)",
  "processing": "Đang xử lý…",
  "save": "Lưu khóa",
  "cancel": "Hủy",
  "other": "Khác",
  "allGroupsSummary": "Tất cả nhóm, bao gồm nhóm tạo sau này",
  "noGroups": "Không có nhóm",
  "ungroupedSummary": ", bao gồm cả tài khoản chưa phân nhóm",
  "noAccountTypes": "Chưa chọn loại tài khoản (không có quyền truy cập tài khoản)",
  "anyPlatform": "Mọi nền tảng",
  "operationFailed": "Thao tác thất bại. Vui lòng thử lại.",
  "nameRequired": "Vui lòng nhập tên khóa",
  "expirationInvalid": "Vui lòng nhập thời hạn hợp lệ",
  "saved": "Đã lưu khóa",
  "statusUpdated": "Đã cập nhật trạng thái khóa",
  "rotated": "Đã xoay vòng khóa",
  "revoked": "Đã thu hồi khóa vĩnh viễn",
  "removed": "Đã xóa khóa khỏi danh sách. Lịch sử thao tác vẫn được giữ lại.",
  "copied": "Đã sao chép khóa",
  "copyFailed": "Sao chép thất bại. Vui lòng sao chép khóa thủ công.",
  "statusRevoked": "Đã thu hồi",
  "statusDisabled": "Đã vô hiệu hóa",
  "statusExpired": "Đã hết hạn",
  "statusEnabled": "Đã bật",
  "summary": "Quyền toàn cục: {globals} · Quy tắc tài nguyên: {rules}",
  "ruleLine": "Quy tắc {index}: {summary}",
  "expires": "Hết hạn: {value}",
  "lastUsed": "Dùng lần cuối: {value}",
  "ruleLegend": "Quy tắc tài nguyên tài khoản và nhóm {index}",
  "groupFallback": "Nhóm #{id}",
  "ruleSummary": "{groups}; Loại tài khoản: {types} (chỉ áp dụng cho thao tác tài khoản); Nền tảng: {platforms}; Thao tác: {count}",
  "rotateConfirm": "Việc xoay vòng “{name}” sẽ làm mất hiệu lực khóa hiện tại ngay lập tức. Tiếp tục?",
  "revokeConfirm": "Việc thu hồi vĩnh viễn “{name}” không thể hoàn tác. Tiếp tục?",
  "deleteConfirm": "Xóa bản ghi khóa “{name}”? Thao tác này chỉ xóa khóa khỏi danh sách. Lịch sử thao tác vẫn được giữ lại.",
  "legacy": "Khóa toàn quyền cũ (khuyến nghị chuyển sang khóa giới hạn phạm vi)",
  "fullAccessLabel": "Toàn quyền truy cập (tương thích khóa quản trị viên cũ)",
  "fullAccessWarning": "Khóa này có thể truy cập toàn bộ tài nguyên quản trị, đọc dữ liệu nhạy cảm và thay đổi cài đặt tài khoản lẫn tài chính, bao gồm các điểm cuối quản trị được bổ sung sau này. Quy tắc nhóm, nền tảng, loại tài khoản và thao tác sẽ không còn giới hạn khóa này. Các điểm cuối yêu cầu phiên trình duyệt quản trị viên hoặc xác minh bổ sung vẫn giữ nguyên yêu cầu đó.",
  "rulesSuspended": "Các quy tắc tài nguyên đang tạm ngưng và sẽ hoạt động trở lại khi tắt toàn quyền truy cập. Thời hạn, giới hạn IP, giới hạn tốc độ và nhật ký thao tác vẫn có hiệu lực.",
  "fullAccessConfirmTitle": "Xác nhận toàn quyền truy cập",
  "fullAccessPhrase": "BẬT TOÀN QUYỀN TRUY CẬP",
  "fullAccessPhraseHint": "Nhập “{phrase}” để xác nhận:",
  "unknownPermission": "Quyền không xác định ({id})",
  "permissions": {
    "accounts_didentity_dread": {
      "label": "Đọc email, gói dịch vụ và thời gian tạo tài khoản (không bao gồm token)",
      "category": "Tài khoản"
    },
    "accounts_dusage_dread": {
      "label": "Đọc và làm mới hạn mức cùng bản chụp trạng thái của tài khoản được cấp quyền",
      "category": "Tài khoản"
    },
    "accounts_dstats_dread": {
      "label": "Đọc thống kê mức sử dụng và chi phí tài khoản",
      "category": "Tài khoản"
    },
    "openai_dquota_dread": {
      "label": "Đọc hạn mức upstream và số lượt đặt lại còn lại của OpenAI",
      "category": "OpenAI"
    },
    "openai_dquota_dreset": {
      "label": "Dùng một lượt đặt lại OpenAI để khôi phục hạn mức",
      "category": "OpenAI"
    },
    "claude_dresets_dread": {
      "label": "Đọc số lượt đặt lại Claude còn lại (không tiêu hao lượt nào)",
      "category": "Claude"
    },
    "openai_dreferrals_dread": {
      "label": "Đọc điều kiện giới thiệu và số lời mời OpenAI còn lại",
      "category": "OpenAI"
    },
    "openai_dreferrals_dinvite": {
      "label": "Gửi email mời OpenAI",
      "category": "OpenAI"
    },
    "accounts_doptions_dwrite": {
      "label": "Ghi tùy chọn danh tính và kết nối OAuth của OpenAI",
      "category": "Tài khoản"
    },
    "accounts_drate_dwrite": {
      "label": "Đặt hệ số tính phí cho tài khoản",
      "category": "Tài khoản"
    },
    "groups_dlist_dread": {
      "label": "Đọc thông tin cơ bản của nhóm đã chọn (tên, nền tảng và trạng thái)",
      "category": "Nhóm"
    },
    "groups_dcapacity_dread": {
      "label": "Đọc sức chứa của nhóm đã chọn (toàn bộ nhóm, không phân biệt loại tài khoản)",
      "category": "Nhóm"
    },
    "openai_dtokens_drefresh": {
      "label": "Làm mới token OpenAI do bên gọi cung cấp (trả về token; được phép dùng proxy đã chọn)",
      "category": "OAuth"
    },
    "accounts_dread": {
      "label": "Đọc thông tin tài khoản (đã ẩn dữ liệu nhạy cảm)",
      "category": "Tài khoản"
    },
    "accounts_dcreate": {
      "label": "Tạo tài khoản",
      "category": "Tài khoản"
    },
    "accounts_dupdate": {
      "label": "Chỉnh sửa tên và ghi chú tài khoản",
      "category": "Tài khoản"
    },
    "accounts_dcredentials": {
      "label": "Ghi thông tin xác thực (không có quyền đọc)",
      "category": "Tài khoản"
    },
    "accounts_dmodels_dwrite": {
      "label": "Chỉnh sửa ID mô hình trong danh sách cho phép và ánh xạ của tài khoản",
      "category": "Tài khoản"
    },
    "accounts_dnetwork": {
      "label": "Thay đổi điểm cuối, proxy và tùy chọn kết nối",
      "category": "Tài khoản"
    },
    "accounts_dstatus": {
      "label": "Bật, tắt và chuyển đổi lập lịch tài khoản",
      "category": "Tài khoản"
    },
    "accounts_dschedule": {
      "label": "Thay đổi mức đồng thời, độ ưu tiên và thời hạn",
      "category": "Tài khoản"
    },
    "accounts_drefresh": {
      "label": "Làm mới thông tin xác thực OAuth",
      "category": "Tài khoản"
    },
    "accounts_drecover": {
      "label": "Xóa lỗi tài khoản và trạng thái giới hạn tốc độ",
      "category": "Tài khoản"
    },
    "accounts_ddelete": {
      "label": "Xóa tài khoản (ảnh hưởng đến các nhóm dùng chung)",
      "category": "Tài khoản"
    },
    "accounts_dgroups": {
      "label": "Thay đổi liên kết nhóm được cấp quyền",
      "category": "Tài khoản"
    },
    "groups_dmodels_dread": {
      "label": "Đọc danh sách mô hình cho phép và các ID ứng viên của nhóm đã chọn",
      "category": "Mô hình nhóm"
    },
    "groups_dmodels_dwrite": {
      "label": "Chỉnh sửa danh sách mô hình cho phép của nhóm đã chọn (ảnh hưởng toàn bộ nhóm)",
      "category": "Mô hình nhóm"
    },
    "proxies_dread": {
      "label": "Đọc danh sách IP proxy ứng viên (phân trang, không kèm thông tin xác thực)",
      "category": "Proxy"
    },
    "models_ddefaults_dread": {
      "label": "Đọc ID mô hình trong danh sách cho phép mặc định và ánh xạ",
      "category": "Mô hình"
    },
    "dashboard_dread": {
      "label": "Đọc báo cáo kinh doanh toàn hệ thống",
      "category": "Báo cáo"
    },
    "users_dread": {
      "label": "Đọc toàn bộ hồ sơ người dùng (bao gồm thông tin liên hệ)",
      "category": "Người dùng"
    },
    "users_dbalance_dread": {
      "label": "Đọc số dư và lịch sử giao dịch của tất cả người dùng",
      "category": "Tài chính"
    },
    "users_dbalance_dwrite": {
      "label": "Cộng hoặc trừ số dư của bất kỳ người dùng nào",
      "category": "Tài chính"
    },
    "users_dquotas_dread": {
      "label": "Đọc hạn mức nền tảng của tất cả người dùng",
      "category": "Người dùng"
    },
    "users_dquotas_dwrite": {
      "label": "Thay đổi và đặt lại hạn mức nền tảng của tất cả người dùng",
      "category": "Người dùng"
    },
    "groups_dread": {
      "label": "Đọc toàn bộ cấu hình nhóm",
      "category": "Nhóm"
    },
    "usage_dread": {
      "label": "Đọc chi tiết mức sử dụng toàn hệ thống và theo người dùng",
      "category": "Báo cáo"
    },
    "payment_dread": {
      "label": "Đọc toàn bộ đơn thanh toán và báo cáo",
      "category": "Tài chính"
    },
    "payment_dcancel": {
      "label": "Hủy đơn thanh toán",
      "category": "Tài chính"
    },
    "payment_dfulfill": {
      "label": "Thử lại việc xử lý đơn thanh toán",
      "category": "Tài chính"
    },
    "payment_drefund": {
      "label": "Hoàn tiền và xác nhận kết quả hoàn tiền",
      "category": "Tài chính"
    },
    "payment_dplans_dread": {
      "label": "Đọc toàn bộ gói thanh toán",
      "category": "Tài chính"
    },
    "payment_dplans_dwrite": {
      "label": "Tạo, chỉnh sửa và xóa gói thanh toán",
      "category": "Tài chính"
    },
    "subscriptions_dread": {
      "label": "Đọc toàn bộ bản ghi gói thuê bao",
      "category": "Gói thuê bao"
    },
    "subscriptions_dassign": {
      "label": "Gán gói thuê bao cho bất kỳ người dùng nào",
      "category": "Gói thuê bao"
    },
    "subscriptions_dextend": {
      "label": "Gia hạn thời gian hết hạn gói thuê bao",
      "category": "Gói thuê bao"
    },
    "subscriptions_drevoke": {
      "label": "Thu hồi gói thuê bao",
      "category": "Gói thuê bao"
    },
    "subscriptions_drestore": {
      "label": "Khôi phục gói thuê bao",
      "category": "Gói thuê bao"
    },
    "subscriptions_dreset": {
      "label": "Đặt lại hạn mức gói thuê bao",
      "category": "Gói thuê bao"
    },
    "announcements_dread": {
      "label": "Đọc toàn bộ thông báo và xác nhận đã đọc",
      "category": "Nội dung"
    },
    "announcements_dwrite": {
      "label": "Tạo, xuất bản và chỉnh sửa thông báo",
      "category": "Nội dung"
    },
    "announcements_ddelete": {
      "label": "Xóa thông báo",
      "category": "Nội dung"
    },
    "promo_dread": {
      "label": "Đọc mã ưu đãi và lịch sử sử dụng",
      "category": "Tài chính"
    },
    "promo_dwrite": {
      "label": "Tạo và chỉnh sửa quyền lợi mã ưu đãi",
      "category": "Tài chính"
    },
    "promo_ddelete": {
      "label": "Xóa mã ưu đãi",
      "category": "Tài chính"
    },
    "ops_dread": {
      "label": "Đọc chỉ số vận hành toàn hệ thống",
      "category": "Giám sát"
    },
    "ops_derrors_dread": {
      "label": "Đọc chi tiết lỗi yêu cầu toàn hệ thống (nhạy cảm)",
      "category": "Giám sát"
    },
    "ops_derrors_dresolve": {
      "label": "Đánh dấu trạng thái xử lý lỗi yêu cầu",
      "category": "Giám sát"
    },
    "ops_dalerts_dread": {
      "label": "Đọc quy tắc và sự kiện cảnh báo toàn hệ thống",
      "category": "Giám sát"
    },
    "ops_dalerts_dwrite": {
      "label": "Thay đổi quy tắc, trạng thái và chế độ tắt tiếng cảnh báo",
      "category": "Giám sát"
    },
    "system_dread": {
      "label": "Đọc phiên bản hệ thống hiện tại và các phiên bản khả dụng",
      "category": "Hệ thống"
    }
  },
  "listSeparator": ", "
}
