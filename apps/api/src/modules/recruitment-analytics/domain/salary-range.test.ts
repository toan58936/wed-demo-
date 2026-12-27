import { describe, expect, it } from 'vitest';
import {
  matchesSalaryFilter,
  type JobSalary,
  type SalaryFilter,
} from './salary-range.js';

const disclosed = (min: number, max: number): JobSalary => ({
  status: 'disclosed',
  min,
  max,
});

const negotiable: JobSalary = {
  status: 'negotiable',
  min: null,
  max: null,
};

describe('matchesSalaryFilter (bảng quyết định đặc tả §3.3)', () => {
  const range20To30: SalaryFilter = { status: 'disclosed', min: 20, max: 30 };

  it.each([
    ['10–19.9 kết thúc dưới cận 20', disclosed(10, 19.9), false],
    ['15–20 chạm cận dưới', disclosed(15, 20), true],
    ['21–25 nằm trọn trong khoảng', disclosed(21, 25), true],
    ['15–40 bao trùm khoảng chọn', disclosed(15, 40), true],
    ['30–35 chạm cận trên', disclosed(30, 35), true],
    ['30.1–40 bắt đầu sau cận 30', disclosed(30.1, 40), false],
    ['Thỏa thuận không có dải lương số', negotiable, false],
  ])('lọc 20–30 triệu: %s → %s', (_caseName, job, expected) => {
    expect(matchesSalaryFilter(job, range20To30)).toBe(expected);
  });

  it('trạng thái all và hai ô trống giữ cả tin công khai lẫn thỏa thuận', () => {
    const filter: SalaryFilter = { status: 'all', min: null, max: null };
    expect(matchesSalaryFilter(disclosed(10, 15), filter)).toBe(true);
    expect(matchesSalaryFilter(negotiable, filter)).toBe(true);
  });

  it('chỉ chọn disclosed và hai ô trống giữ toàn bộ tin công khai, loại thỏa thuận', () => {
    const filter: SalaryFilter = { status: 'disclosed', min: null, max: null };
    expect(matchesSalaryFilter(disclosed(0, 5), filter)).toBe(true);
    expect(matchesSalaryFilter(negotiable, filter)).toBe(false);
  });

  it('chọn negotiable chỉ giữ tin thỏa thuận', () => {
    const filter: SalaryFilter = { status: 'negotiable', min: null, max: null };
    expect(matchesSalaryFilter(negotiable, filter)).toBe(true);
    expect(matchesSalaryFilter(disclosed(20, 30), filter)).toBe(false);
  });

  it('chỉ truyền cận dưới L hoặc chỉ truyền cận trên U', () => {
    expect(
      matchesSalaryFilter(disclosed(15, 20), {
        status: 'all',
        min: 20,
        max: null,
      }),
    ).toBe(true);
    expect(
      matchesSalaryFilter(disclosed(15, 19.9), {
        status: 'all',
        min: 20,
        max: null,
      }),
    ).toBe(false);
    expect(
      matchesSalaryFilter(disclosed(30, 40), {
        status: 'all',
        min: null,
        max: 30,
      }),
    ).toBe(true);
    expect(
      matchesSalaryFilter(disclosed(30.1, 40), {
        status: 'all',
        min: null,
        max: 30,
      }),
    ).toBe(false);
  });

  it('ném lỗi khi cận dưới lớn hơn cận trên (L > U)', () => {
    expect(() =>
      matchesSalaryFilter(disclosed(20, 30), {
        status: 'disclosed',
        min: 30,
        max: 20,
      }),
    ).toThrow('Lương từ phải nhỏ hơn hoặc bằng lương đến.');
  });

  it('ném lỗi khi chọn negotiable nhưng vẫn truyền cận số', () => {
    expect(() =>
      matchesSalaryFilter(negotiable, {
        status: 'negotiable',
        min: 20,
        max: null,
      }),
    ).toThrow('Không thể truyền cận lương khi trạng thái là negotiable.');
  });
});
