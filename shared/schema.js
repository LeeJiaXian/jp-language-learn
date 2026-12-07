// 自己寫的小型 schema 驗證器（JSON Schema 的子集），前端（匯入備份）與內容工具共用。
//
// 支援的關鍵字：type、enum、pattern、minLength、minimum、minItems、maxItems、
// items、properties、required、additionalProperties（false 或一個 schema）、format。
// format 由呼叫端以 options.formats 提供：(value) => 錯誤訊息陣列。

function typeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (Number.isInteger(value)) return 'integer';
  return typeof value;
}

function matchesType(value, type) {
  const actual = typeOf(value);
  if (type === 'number') return actual === 'number' || actual === 'integer';
  return actual === type;
}

/**
 * @returns {Array<{path: string, message: string}>} 空陣列代表通過
 */
export function validateSchema(value, schema, options = {}, path = '$', errors = []) {
  const { formats = {} } = options;
  const push = (message) => errors.push({ path, message });

  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => matchesType(value, t))) {
      push(`型別應為 ${types.join(' 或 ')}，實際是 ${typeOf(value)}`);
      return errors;
    }
  }
  if (schema.enum && !schema.enum.includes(value)) {
    push(`值「${value}」不在允許清單：${schema.enum.join('、')}`);
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      push(`長度至少要 ${schema.minLength}`);
    }
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) {
      push(`「${value}」不符合格式 ${schema.pattern}`);
    }
  }
  if (typeof value === 'number' && schema.minimum !== undefined && value < schema.minimum) {
    push(`不能小於 ${schema.minimum}`);
  }
  if (schema.format) {
    const check = formats[schema.format];
    if (!check) throw new Error(`未定義的 format：${schema.format}`);
    for (const message of check(value)) push(message);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      push(`至少要有 ${schema.minItems} 項`);
    }
    if (schema.maxItems !== undefined && value.length > schema.maxItems) {
      push(`最多只能有 ${schema.maxItems} 項`);
    }
    if (schema.items) {
      value.forEach((item, i) => validateSchema(item, schema.items, options, `${path}[${i}]`, errors));
    }
  }
  if (typeOf(value) === 'object') {
    const properties = schema.properties ?? {};
    for (const key of schema.required ?? []) {
      if (!(key in value)) push(`缺少必要欄位「${key}」`);
    }
    for (const [key, child] of Object.entries(value)) {
      if (properties[key]) {
        validateSchema(child, properties[key], options, `${path}.${key}`, errors);
      } else if (schema.additionalProperties === false) {
        push(`不認得的欄位「${key}」`);
      } else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
        validateSchema(child, schema.additionalProperties, options, `${path}.${key}`, errors);
      }
    }
  }
  return errors;
}
