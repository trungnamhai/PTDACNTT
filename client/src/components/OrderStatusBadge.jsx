import { ORDER_STATUS_MAP } from '../utils/format';

export default function OrderStatusBadge({ status }) {
  const info = ORDER_STATUS_MAP[status] || { label: status, className: 'badge-pending' };
  return <span className={`badge ${info.className}`}>{info.label}</span>;
}
