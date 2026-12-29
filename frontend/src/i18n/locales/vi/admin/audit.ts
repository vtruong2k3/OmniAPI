export default {
  audit: {
    title: 'Nhật ký thao tác',
    description: 'Ghi lại các thao tác trên mặt phẳng quản trị của quản trị viên và người dùng. Thông tin xác thực trong header chỉ giữ lại ký tự đầu/cuối và nội dung yêu cầu đã được ẩn dữ liệu nhạy cảm. Không thể xóa từng mục riêng lẻ; việc xóa toàn bộ cần xác thực hai yếu tố.',
    clearAll: 'Xóa tất cả',
    empty: 'Chưa có nhật ký thao tác nào',
    loadFailed: 'Tải nhật ký thao tác thất bại',
    filters: {
      all: 'Tất cả',
      q: 'Từ khóa',
      qPlaceholder: 'Đường dẫn / hành động / email người thao tác',
      actorEmail: 'Email người thao tác',
      action: 'Hành động',
      clientIp: 'IP máy khách',
      method: 'Phương thức',
      authMethod: 'Phương thức xác thực',
      result: 'Kết quả',
      resultSuccess: 'Thành công',
      resultFailure: 'Thất bại',
      startTime: 'Thời gian bắt đầu',
      endTime: 'Thời gian kết thúc'
    },
    columns: {
      time: 'Thời gian',
      actor: 'Người thao tác',
      action: 'Hành động',
      method: 'Phương thức',
      result: 'Kết quả',
      clientIp: 'IP máy khách',
      detail: 'Chi tiết'
    },
    detail: {
      title: 'Chi tiết nhật ký thao tác',
      actorRole: 'Vai trò',
      methodPath: 'Phương thức / đường dẫn',
      latency: 'Độ trễ',
      requestId: 'Request ID',
      credential: 'Thông tin xác thực (đã che)',
      userAgent: 'User-Agent',
      requestBody: 'Nội dung yêu cầu (đã ẩn dữ liệu nhạy cảm)',
      extra: 'Thông tin bổ sung'
    },
    clearConfirm: {
      title: 'Xóa tất cả nhật ký thao tác',
      message: 'Thao tác này sẽ xóa vĩnh viễn toàn bộ nhật ký thao tác và không thể hoàn tác. Chính hành động xóa này cũng sẽ được ghi lại. Tiếp tục?',
      totpTitle: 'Nhập mã xác thực hai yếu tố',
      totpHint: 'Việc xóa nhật ký thao tác yêu cầu xác minh TOTP mới.',
      success: 'Đã xóa {count} bản ghi nhật ký thao tác',
      failed: 'Xóa nhật ký thao tác thất bại'
    }
  }
}
