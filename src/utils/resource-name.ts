/**
 * Convert a Reactor API resource type name to a SDK method name segment.
 * e.g. "data_elements" → "DataElements", "rule_components" → "RuleComponents"
 * With singular=true: "data_elements" → "DataElement"
 */
function makeSingular(name: string): string {
  if (name.endsWith('ies')) return name.replace(/ies$/, 'y');
  if (name.endsWith('s')) return name.slice(0, -1);
  return name;
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function toMethodName(resourceType: string, singular = false): string {
  const name = singular ? makeSingular(resourceType) : resourceType;
  return name.split('_').map(capitalize).join('');
}
