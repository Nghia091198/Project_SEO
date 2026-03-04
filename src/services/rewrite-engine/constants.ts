/**
 * Rewrite rules and constraint texts sent to AI.
 * Centralized so product/legal can update without touching code.
 */

export const REWRITE_CONSTRAINTS = [
  'KHÔNG thêm thông tin mới.',
  'KHÔNG sửa dữ liệu thực tế (số liệu, tên, ngày tháng).',
  'KHÔNG thay đổi con số.',
  'KHÔNG thay đổi luận điểm chính.',
  'Chỉ cải thiện: rõ ràng, cấu trúc SEO, vị trí từ khóa.',
] as const;

export const REWRITE_SECTION_INSTRUCTIONS: Record<string, string> = {
  title: 'Viết lại chỉ tiêu đề (Title Tag). Giữ ý chính, tối ưu độ dài 50-60 ký tự, đưa từ khóa lên đầu nếu phù hợp.',
  meta: 'Viết lại chỉ meta description. Giữ ý chính, 150-160 ký tự, có từ khóa và CTA.',
  intro: 'Viết lại chỉ đoạn mở đầu. Giữ ý chính, có thể đưa từ khóa vào 100 từ đầu. Không thêm ý mới.',
  heading: 'Chỉnh lại nội dung thẻ heading (H1/H2/H3) cho rõ ràng và có từ khóa khi phù hợp. Không đổi cấu trúc ý.',
  body: 'Viết lại đoạn này để rõ ràng hơn và tối ưu từ khóa. Không thêm sự kiện mới, không sửa số.',
};
