"use client"

import { persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage' // defaults to localStorage for web
import { rootReducer } from './rootReducer'

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'], // only persist auth slice
}

export const persistedReducer = persistReducer(persistConfig, rootReducer)
