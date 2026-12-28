import { describe, expect, it } from 'vitest';
import { validateJobBatchRows } from './job-batch-contract.js';

function makeValidRow(overrides: Record<string, unknown> = {}) {
  return {
    batch_date: new Date('2026-08-23T00:00:00.000Z'),
    source: 'topcv',
    job_id: '100',
    job_role: 'data_analyst',
    locations: ['Hà Nội', 'Hà Nội'],
    job_skills: ['SQL', 'Python', 'SQL'],
    seniority_level: 'middle',
    work_mode: 'onsite',
    salary_status: 'disclosed',
    salary_min: 15,
    salary_max: 25,
    salary_currency: 'VND (Millions)',
    ...overrides,
  };
}

describe('validateJobBatchRows (đặc tả §5.1, KT-01, AC-45)', () => {
  it('nhận tệp hợp lệ, cho phép cùng job_id ở hai nguồn khác nhau và loại nhãn lặp', () => {
    const result = validateJobBatchRows([
      makeValidRow({ source: 'topcv', job_id: '100' }),
      makeValidRow({
        source: 'itviec',
        job_id: '100',
        job_skills: [],
        salary_status: 'negotiable',
        salary_min: null,
        salary_max: null,
      }),
    ]);

    expect(result.batchDate).toBe('2026-08-23');
    expect(result.topcvCount).toBe(1);
    expect(result.itviecCount).toBe(1);
    expect(result.rows[0].locations).toEqual(['Hà Nội']);
    expect(result.rows[0].jobSkills).toEqual(['SQL', 'Python']);
    expect(result.rows[1].jobSkills).toEqual([]);
  });

  it('từ chối tệp rỗng', () => {
    expect(() => validateJobBatchRows([])).toThrow('rỗng');
  });

  it('từ chối hai dòng trùng cặp (source, job_id)', () => {
    expect(() =>
      validateJobBatchRows([
        makeValidRow({ source: 'topcv', job_id: '100' }),
        makeValidRow({ source: 'topcv', job_id: '100' }),
      ]),
    ).toThrow('Dòng 2, trường "job_id": trùng cặp (topcv, 100).');
  });

  it('từ chối tệp lẫn hai ngày batch_date khác nhau', () => {
    expect(() =>
      validateJobBatchRows([
        makeValidRow({ batch_date: new Date('2026-08-23T00:00:00.000Z') }),
        makeValidRow({
          job_id: '101',
          batch_date: new Date('2026-08-24T00:00:00.000Z'),
        }),
      ]),
    ).toThrow('Dòng 2, trường "batch_date"');
  });

  it('từ chối tin công khai bị đảo cận lương (salary_min > salary_max)', () => {
    expect(() =>
      validateJobBatchRows([makeValidRow({ salary_min: 30, salary_max: 20 })]),
    ).toThrow('Dòng 1, trường "salary_min"');
  });

  it('từ chối tin lương thỏa thuận nhưng vẫn có cận số', () => {
    expect(() =>
      validateJobBatchRows([
        makeValidRow({
          salary_status: 'negotiable',
          salary_min: 20,
          salary_max: null,
        }),
      ]),
    ).toThrow('Dòng 1, trường "salary_status"');
  });

  it('từ chối thiếu cột bắt buộc, nguồn lạ hoặc sai đơn vị tiền tệ', () => {
    const missingRole: Record<string, unknown> = makeValidRow();
    delete missingRole.job_role;
    expect(() => validateJobBatchRows([missingRole])).toThrow(
      'Dòng 1, trường "job_role"',
    );
    expect(() =>
      validateJobBatchRows([makeValidRow({ source: 'linkedin' })]),
    ).toThrow('Dòng 1, trường "source"');
    expect(() =>
      validateJobBatchRows([makeValidRow({ salary_currency: 'USD' })]),
    ).toThrow('Dòng 1, trường "salary_currency"');
  });
});
