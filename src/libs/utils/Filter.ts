export interface FilterConfig {
  type: 'enum' | 'bool' | 'numberrange' | 'daterange' | string;
  property: string;
  function?: (row: Record<string, unknown>, filterValue: unknown, config: FilterConfig) => boolean;
}

export type FilterFunction = (
  row: Record<string, unknown>,
  filterValue: unknown,
  config: FilterConfig
) => boolean;

export function applyFiltersToList<T>(
  rows: T[],
  filters: Record<string, unknown>,
  config: Record<string, FilterConfig>
): T[] {
  let res = [...rows];
  for (const key of Object.keys(filters)) {
    res = res.filter((row) => applyFilter(row as Record<string, unknown>, filters[key], config[key]));
  }
  return res;
}

const filterFunctions: Record<string, FilterFunction> = {
  enum: filterEnum,
  bool: filterBool,
  numberrange: filterNumberrange,
  daterange: filterDaterange,
};

function applyFilter(row: Record<string, unknown>, filterValue: unknown, config: FilterConfig): boolean {
  if (filterValue === null) {
    return true;
  }
  if (typeof config.function === 'function') {
    return config.function(row, filterValue, config);
  }
  if (Object.prototype.hasOwnProperty.call(filterFunctions, config.type)) {
    return filterFunctions[config.type](row, filterValue, config);
  }
  return false;
}

export function filterEnum(
  row: Record<string, unknown>,
  filterValue: unknown,
  config: FilterConfig
): boolean {
  const value = getPropValue(row, config.property);
  return Array.isArray(filterValue) && filterValue.length > 0 ? filterValue.includes(value) : true;
}

export function filterBool(
  row: Record<string, unknown>,
  filterValue: unknown,
  config: FilterConfig
): boolean {
  const value = getPropValue(row, config.property);
  return filterValue === value;
}

export function filterNumberrange(
  row: Record<string, unknown>,
  filterValue: unknown,
  config: FilterConfig
): boolean {
  const value = Number(getPropValue(row, config.property));
  if (!Array.isArray(filterValue) || filterValue.length !== 2) {
    return true;
  }
  const [min, max] = filterValue as [number, number];
  if (Number.isFinite(min) && value < min) {
    return false;
  }
  if (Number.isFinite(max) && value > max) {
    return false;
  }
  return true;
}

export function filterDaterange(
  row: Record<string, unknown>,
  filterValue: unknown,
  config: FilterConfig
): boolean {
  if (!Array.isArray(filterValue) || filterValue.length < 2) {
    return true;
  }
  const value = getPropValue(row, config.property);
  const dateValue = new Date(value as string | number | Date);
  const startDate = new Date(filterValue[0] as string | number | Date);
  if (filterValue[1] === null) {
    return dateValue >= startDate && dateValue <= new Date();
  }
  const endDate = new Date(filterValue[1] as string | number | Date);
  return dateValue >= startDate && dateValue <= endDate;
}

export function getPropValue(row: Record<string, unknown>, property: string): unknown {
  const propertyPath = property.split('.');
  let value: unknown = row;
  for (const key of propertyPath) {
    if (value == null || typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, key)) {
      return null;
    }
    value = (value as Record<string, unknown>)[key];
  }
  return value;
}
