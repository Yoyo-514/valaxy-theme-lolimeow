import type { ResolvedValaxyOptions } from 'valaxy'
import type { Plugin, UserConfig } from 'vite'
import type { ThemeConfig } from '../types'
import { resolveThemeColorsScss } from './colors'

// write a vite plugin
// https://vitejs.dev/guide/api-plugin.html
export function themePlugin(options: ResolvedValaxyOptions<ThemeConfig>): Plugin {
  const themeConfig = options.config.themeConfig || {}

  return {
    name: 'valaxy-theme-lolimeow',

    config(userConfig: UserConfig) {
      const scssOptions = userConfig.css?.preprocessorOptions?.scss ?? {}
      const userAdditionalData = scssOptions.additionalData
      const themeAdditionalData = resolveThemeColorsScss(themeConfig.ui)

      return {
        css: {
          preprocessorOptions: {
            scss: {
              // 使用函数避免 Vite 再次拼接字符串；保留用户回调与 source map。
              additionalData: (source: string, filename: string) => {
                const themedSource = themeAdditionalData + source
                if (typeof userAdditionalData === 'function')
                  return userAdditionalData(themedSource, filename)
                return `${themeAdditionalData + (userAdditionalData ?? '')}\n${source}`
              },
            },
          },
        },
      }
    },

  }
}
