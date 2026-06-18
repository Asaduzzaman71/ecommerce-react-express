import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Text } from 'react-native'
import { colors } from '@/lib/theme'
import { useCart } from '@/features/cart/hooks/useCart'
import { useAuthStore } from '@/features/auth/store'
import type { TabParamList, ProductsStackParamList, CartStackParamList, AccountStackParamList } from './types'

import ProductsScreen from '@/screens/ProductsScreen'
import ProductDetailScreen from '@/screens/ProductDetailScreen'
import CartScreen from '@/screens/CartScreen'
import CheckoutScreen from '@/screens/CheckoutScreen'
import OrdersScreen from '@/screens/OrdersScreen'
import LoginScreen from '@/screens/auth/LoginScreen'
import RegisterScreen from '@/screens/auth/RegisterScreen'
import ProfileScreen from '@/screens/ProfileScreen'

const Tab = createBottomTabNavigator<TabParamList>()
const ProductsStack = createNativeStackNavigator<ProductsStackParamList>()
const CartStack = createNativeStackNavigator<CartStackParamList>()
const AccountStack = createNativeStackNavigator<AccountStackParamList>()

function ProductsNavigator() {
  return (
    <ProductsStack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: colors.white }, headerTintColor: colors.primary }}
    >
      <ProductsStack.Screen name="ProductsList" component={ProductsScreen} options={{ title: 'Products' }} />
      <ProductsStack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
    </ProductsStack.Navigator>
  )
}

function CartNavigator() {
  return (
    <CartStack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: colors.white }, headerTintColor: colors.primary }}
    >
      <CartStack.Screen name="CartList" component={CartScreen} options={{ title: 'Cart' }} />
      <CartStack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
    </CartStack.Navigator>
  )
}

function AccountNavigator() {
  const { user } = useAuthStore()
  return (
    <AccountStack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <AccountStack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ headerShown: true, title: 'My Account', headerStyle: { backgroundColor: colors.white }, headerTintColor: colors.primary }}
        />
      ) : (
        <>
          <AccountStack.Screen name="Login" component={LoginScreen} />
          <AccountStack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </AccountStack.Navigator>
  )
}

export function TabNavigator() {
  const { data: cart } = useCart()
  const itemCount = cart?.itemCount ?? 0

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.white },
      }}
    >
      <Tab.Screen
        name="ProductsTab"
        component={ProductsNavigator}
        options={{
          title: 'Products',
          tabBarIcon: ({ size }) => <Text style={{ fontSize: size - 2 }}>🛍️</Text>,
        }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartNavigator}
        options={{
          title: 'Cart',
          tabBarIcon: ({ size }) => <Text style={{ fontSize: size - 2 }}>🛒</Text>,
          tabBarBadge: itemCount > 0 ? itemCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.primary },
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersScreen}
        options={{
          title: 'Orders',
          headerShown: true,
          headerStyle: { backgroundColor: colors.white },
          headerTintColor: colors.primary,
          tabBarIcon: ({ size }) => <Text style={{ fontSize: size - 2 }}>📦</Text>,
        }}
      />
      <Tab.Screen
        name="AccountTab"
        component={AccountNavigator}
        options={{
          title: 'Account',
          tabBarIcon: ({ size }) => <Text style={{ fontSize: size - 2 }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  )
}
