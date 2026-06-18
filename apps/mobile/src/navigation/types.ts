import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs'
import type { NavigatorScreenParams } from '@react-navigation/native'

export type AccountStackParamList = {
  Login: undefined
  Register: undefined
  Profile: undefined
}

export type ProductsStackParamList = {
  ProductsList: undefined
  ProductDetail: { slug: string; name: string }
}

export type CartStackParamList = {
  CartList: undefined
  Checkout: undefined
}

export type TabParamList = {
  ProductsTab: NavigatorScreenParams<ProductsStackParamList>
  CartTab: NavigatorScreenParams<CartStackParamList>
  OrdersTab: undefined
  AccountTab: NavigatorScreenParams<AccountStackParamList>
}

export type AccountStackScreenProps<T extends keyof AccountStackParamList> =
  NativeStackScreenProps<AccountStackParamList, T>

export type ProductsStackScreenProps<T extends keyof ProductsStackParamList> =
  NativeStackScreenProps<ProductsStackParamList, T>

export type CartStackScreenProps<T extends keyof CartStackParamList> =
  NativeStackScreenProps<CartStackParamList, T>

export type TabScreenProps<T extends keyof TabParamList> =
  BottomTabScreenProps<TabParamList, T>
