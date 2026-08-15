import { THEME_TOKENS, type ThemeTokens } from "./tokens";

export function getTokens(activeTheme: string): ThemeTokens {
  return THEME_TOKENS[activeTheme] ?? THEME_TOKENS.walnut;
}
