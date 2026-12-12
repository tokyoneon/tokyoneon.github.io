import { defineEcConfig } from 'astro-expressive-code'
import { pluginCollapsibleSections } from '@expressive-code/plugin-collapsible-sections'
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers'
import { pluginPwned } from './plugins/ec-pwned.mjs'

const HEXTRA = {
  light: {
    codeBg: 'hsl(212 100% 39% / 0.05)',
    barBg: 'hsl(212 100% 39% / 0.1)',

    border: 'hsl(212 100% 39% / 0.12)',
    markBg: 'hsl(212 100% 32% / 0.1)',
    markBorder: 'hsl(212 100% 32% / 0.4)',
    title: 'oklch(37.3% 0.034 259.733)',
    gutter: 'oklch(43.9% 0 0)',
  },
  dark: {
    codeBg: 'hsl(204 100% 77% / 0.1)',
    barBg: 'hsl(204 100% 77% / 0.2)',
    border: 'hsl(204 100% 77% / 0.16)',
    markBg: 'hsl(204 100% 32% / 0.1)',
    markBorder: 'hsl(204 100% 77% / 0.4)',
    title: 'oklch(92.8% 0.006 264.531)',
    gutter: 'oklch(87% 0 0)',
  },
}
const hx = (key) => (ctx) => HEXTRA[ctx.theme.type === 'dark' ? 'dark' : 'light'][key]

export default defineEcConfig({
  defaultLocale: 'zh-CN',
  defaultProps: {
    wrap: false,
    collapseStyle: 'collapsible-auto',
    showLineNumbers: false,
    preserveIndent: true,

    frame: 'code',
  },
  minSyntaxHighlightingColorContrast: 0,

  styleOverrides: {
    uiFontFamily: 'var(--font-sans)',
    uiFontSize: '1em',
    codeFontFamily: 'var(--font-mono)',
    codeFontSize: '0.85rem',
    codeLineHeight: '1.4',
    borderRadius: '0',
    codePaddingBlock: '0.8571429em',
    codePaddingInline: '1.1428571em',

    codeBackground: hx('codeBg'),
    borderColor: hx('border'),
    gutterForeground: hx('gutter'),
    gutterHighlightForeground: hx('gutter'),

    frames: {
      frameBoxShadowCssValue: false,
      inlineButtonBackgroundActiveOpacity: '0.2',
      inlineButtonBackgroundHoverOrFocusOpacity: '0.1',

      editorTabBarBackground: hx('barBg'),
      editorActiveTabBackground: 'transparent',
      editorActiveTabForeground: hx('title'),
      editorActiveTabBorderColor: 'transparent',
      editorActiveTabIndicatorTopColor: 'transparent',
      editorActiveTabIndicatorBottomColor: 'transparent',
      editorTabBarBorderBottomColor: hx('border'),
      editorTabBarBorderColor: 'transparent',
    },
    textMarkers: {

      markBackground: hx('markBg'),

      markBorderColor: hx('markBorder'),

      backgroundOpacity: '0.2',
      borderOpacity: '0.4',
    },
    lineNumbers: {
      foreground: hx('gutter'),
      highlightForeground: hx('gutter'),
    },
  },

  plugins: [
    pluginCollapsibleSections({
      defaultCollapsed: false,
    }),
    pluginLineNumbers(),

    pluginPwned(),
  ],

  themes: ['catppuccin-macchiato', 'catppuccin-latte'],
  themeCssSelector: (theme) => (theme.name === 'catppuccin-macchiato' ? '.dark' : ':root:not(.dark)'),
  useDarkModeMediaQuery: false,
  emitExternalStylesheet: false,
})
