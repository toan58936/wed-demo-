export type SalaryStatus = 'disclosed' | 'negotiable';

export interface JobSalary {
  status: SalaryStatus;
  min: number | null;
  max: number | null;
}

export interface SalaryFilter {
  status: 'all' | SalaryStatus;
  min: number | null;
  max: number | null;
}

/**
 * Kiểm tra một tin tuyển dụng có khớp bộ lọc lương hay không (đặc tả §3.3).
 * So sánh trực tiếp trên giá trị gốc (triệu đồng), tính cả điểm chạm biên.
 */
export function matchesSalaryFilter(
  job: JobSalary,
  filter: SalaryFilter,
): boolean {
  const hasLower = filter.min !== null;
  const hasUpper = filter.max !== null;

  if (filter.status === 'negotiable') {
    if (hasLower || hasUpper) {
      throw new Error(
        'Không thể truyền cận lương khi trạng thái là negotiable.',
      );
    }
    return job.status === 'negotiable';
  }

  if (hasLower && hasUpper && filter.min! > filter.max!) {
    throw new Error('Lương từ phải nhỏ hơn hoặc bằng lương đến.');
  }

  if (filter.status === 'all' && !hasLower && !hasUpper) {
    return true;
  }

  if (job.status !== 'disclosed' || job.min === null || job.max === null) {
    return false;
  }

  if (hasLower && job.max < filter.min!) {
    return false;
  }

  if (hasUpper && job.min > filter.max!) {
    return false;
  }

  return true;
}
