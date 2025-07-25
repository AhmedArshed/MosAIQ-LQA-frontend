// Locale utility functions and constants

import { 
  LocaleCodeEnum, 
  LocaleOptionInterface, 
  LocaleGroupInterface, 
  LocaleInfoInterface,
  getLocaleDisplayName, 
  getLocaleFlag, 
  getLocalesByLanguage, 
  getSupportedLanguages 
} from '@/types/locale'

// Constants use SCREAMING_SNAKE_CASE
export const ALL_LOCALE_OPTIONS: LocaleOptionInterface[] = Object.values(LocaleCodeEnum).map(code => ({
  value: code,
  label: getLocaleDisplayName(code),
  flag: getLocaleFlag(code)
}))

export const COMMON_LOCALES: LocaleCodeEnum[] = [
  LocaleCodeEnum.EN_US,
  LocaleCodeEnum.EN_GB,
  LocaleCodeEnum.FR_FR,
  LocaleCodeEnum.DE_DE,
  LocaleCodeEnum.ES_ES,
  LocaleCodeEnum.IT_IT,
  LocaleCodeEnum.PT_BR,
  LocaleCodeEnum.RU_RU,
  LocaleCodeEnum.ZH_CN,
  LocaleCodeEnum.JA_JP,
  LocaleCodeEnum.KO_KR,
  LocaleCodeEnum.AR_SA,
]

export const COMMON_LOCALE_OPTIONS: LocaleOptionInterface[] = COMMON_LOCALES.map(code => ({
  value: code,
  label: getLocaleDisplayName(code),
  flag: getLocaleFlag(code)
}))

// Functions use camelCase
export function getGroupedLocaleOptions(): LocaleGroupInterface[] {
  const localesByLanguage = getLocalesByLanguage()
  
  return Object.entries(localesByLanguage).map(([language, locales]) => ({
    label: language.toUpperCase(),
    options: locales.map(code => ({
      value: code,
      label: getLocaleDisplayName(code),
      flag: getLocaleFlag(code)
    }))
  }))
}

export function isValidLocale(locale: string): locale is LocaleCodeEnum {
  return Object.values(LocaleCodeEnum).includes(locale as LocaleCodeEnum)
}

export function getLocaleInfo(locale: string): LocaleInfoInterface {
  return {
    code: locale,
    displayName: getLocaleDisplayName(locale),
    flag: getLocaleFlag(locale),
    isValid: isValidLocale(locale),
    language: locale.split('_')[0],
    country: locale.split('_')[1]
  }
}
