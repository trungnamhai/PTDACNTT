export function formatPrice(amount) {
  if (amount === null || amount === undefined) return '';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr.replace(' ', 'T'));
  if (isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

export const ORDER_STATUS_MAP = {
  pending: { label: 'Chờ xác nhận', className: 'badge-pending' },
  confirmed: { label: 'Đã xác nhận', className: 'badge-confirmed' },
  shipping: { label: 'Đang giao hàng', className: 'badge-shipping' },
  delivered: { label: 'Đã giao thành công', className: 'badge-delivered' },
  cancelled: { label: 'Đã hủy', className: 'badge-cancelled' }
};

export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80';
