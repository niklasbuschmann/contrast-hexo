import { fab } from "@fortawesome/free-brands-svg-icons";
import { fas } from "@fortawesome/free-solid-svg-icons";

export function menuSymbols({ navigation, external, footer }) {
  const selected = new Set([...navigation, ...external, ...footer].map(item => Array.isArray(item) ? item[2] : item.icon));
  selected.add("search");
  const symbols = {};
  for (const { iconName, icon } of [...Object.values(fab), ...Object.values(fas)]) {
    if (!selected.has(iconName)) continue;
    const [width, height, , , path] = icon;
    symbols[iconName] = `<symbol id="${iconName}" viewBox="0 0 ${width} ${height}"><path fill="currentColor" d="${path}"/></symbol>`;
  }
  return symbols;
}
