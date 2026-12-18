import { WebMcpObjectSchema } from './modelContext';

const SCHEMA_KEYWORDS = new Set([
  'type',
  'properties',
  'required',
  'additionalProperties',
  'description',
  'enum',
  'items',
  'anyOf',
]);

const SCHEMA_TYPES = new Set([
  'string',
  'number',
  'integer',
  'boolean',
  'object',
  'array',
  'null',
]);

export const stringProp = (
  description: string,
  extra: Record<string, unknown> = {}
): object => ({
  type: 'string',
  description,
  ...extra,
});

export const objectSchema = (
  properties: Record<string, object>,
  required: readonly string[] = []
): WebMcpObjectSchema => ({
  type: 'object',
  properties,
  additionalProperties: false,
  ...(required.length > 0 ? { required: [...required] } : {}),
});

/** Success and error results. Agents drop an error object the schema does not allow. */
export const anyOfSchema = (branches: readonly object[]): object => ({
  anyOf: [...branches],
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Problems a browser schema check would report: non-JSON schemas, unknown
 * keywords, object schemas that are not closed, and required keys with no property.
 */
export const schemaProblems = (schema: object, label: string): string[] => {
  const problems: string[] = [];
  let serialized: string;
  try {
    serialized = JSON.stringify(schema);
  } catch {
    return [`${label} does not serialize to JSON`];
  }
  if (!serialized || serialized === 'null' || serialized[0] !== '{') {
    return [`${label} does not serialize to a JSON object`];
  }

  const visit = (node: unknown, path: string) => {
    if (!isRecord(node)) {
      problems.push(`${path} is not a schema object`);
      return;
    }
    Object.keys(node).forEach(key => {
      if (!SCHEMA_KEYWORDS.has(key)) {
        problems.push(`${path} uses unsupported keyword ${key}`);
      }
    });
    if ('type' in node && (typeof node.type !== 'string' || !SCHEMA_TYPES.has(node.type))) {
      problems.push(`${path} has an unsupported type`);
    }
    if ('enum' in node) {
      if (!Array.isArray(node.enum) || node.enum.length === 0) {
        problems.push(`${path} has an empty enum`);
      } else if (node.type === 'string' && node.enum.some(item => typeof item !== 'string')) {
        problems.push(`${path} enum does not match type string`);
      }
    }
    if (node.type === 'object' || 'properties' in node) {
      if (node.additionalProperties !== false) {
        problems.push(`${path} does not set additionalProperties to false`);
      }
      const properties = node.properties;
      if (!isRecord(properties)) {
        problems.push(`${path} is missing properties`);
      } else {
        const required = Array.isArray(node.required) ? node.required : [];
        required.forEach(key => {
          if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(properties, key)) {
            problems.push(`${path} requires ${String(key)}, which is not a property`);
          }
        });
        Object.entries(properties).forEach(([key, child]) => {
          visit(child, `${path}.${key}`);
        });
      }
    }
    if (node.type === 'array') {
      if (!('items' in node)) {
        problems.push(`${path} is an array without items`);
      } else {
        visit(node.items, `${path}.items`);
      }
    }
    if (Array.isArray(node.anyOf)) {
      node.anyOf.forEach((branch, index) => visit(branch, `${path}.anyOf[${index}]`));
    }
  };

  visit(schema, label);
  return problems;
};
