export type PaginatedOption = { limit?: string; page?: string };
export type PaginatedResponse<T> = {
  total: number;
  page: number;
  limit: number;
  data: T[];
};

export function paginate<T>(
  options: PaginatedOption,
  array: T[],
): PaginatedResponse<T> {
  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 10;
  const start = (page - 1) * limit;
  const end = start + limit;
  const data = array.slice(start, end);

  return {
    total: array.length,
    page,
    limit,
    data,
  };
}
