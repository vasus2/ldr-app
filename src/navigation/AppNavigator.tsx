import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useCouple } from '@/hooks/useCouple';
import { colors } from '@/theme/colors';
import { LoginScreen } from '@/screens/Auth/LoginScreen';
import { SignUpScreen } from '@/screens/Auth/SignUpScreen';
import { PairingScreen } from '@/screens/Pairing/PairingScreen';
import { HomeScreen } from '@/screens/Home/HomeScreen';
import { GamesHomeScreen } from '@/screens/Games/GamesHomeScreen';
import { ThisOrThatScreen } from '@/screens/Games/ThisOrThatScreen';
import { QuizGameScreen } from '@/screens/Games/QuizGameScreen';
import { BucketListScreen } from '@/screens/BucketList/BucketListScreen';
import { ProfileScreen } from '@/screens/Profile/ProfileScreen';
import { AuthStackParamList, GamesStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const GamesStack = createNativeStackNavigator<GamesStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    primary: colors.primary,
    text: colors.textPrimary,
    border: colors.border,
  },
};

const LoadingView = () => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
    <ActivityIndicator size="large" color={colors.primary} />
  </View>
);

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="SignUp" component={SignUpScreen} />
  </AuthStack.Navigator>
);

const GamesNavigator = () => (
  <GamesStack.Navigator>
    <GamesStack.Screen
      name="GamesHome"
      component={GamesHomeScreen}
      options={{ headerShown: false }}
    />
    <GamesStack.Screen
      name="ThisOrThat"
      component={ThisOrThatScreen}
      options={{ title: 'This or That' }}
    />
    <GamesStack.Screen
      name="QuizGame"
      component={QuizGameScreen}
      options={{ title: 'Couple Quiz' }}
    />
  </GamesStack.Navigator>
);

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textSecondary,
      tabBarStyle: {
        backgroundColor: colors.surface,
        borderTopColor: colors.border,
        paddingBottom: 6,
        height: 68,
      },
      tabBarIcon: ({ color, size }) => {
        const iconMap: Record<string, any> = {
          Home: 'heart-outline',
          Games: 'game-controller-outline',
          Bucket: 'list-outline',
          Profile: 'person-circle-outline',
        };
        const iconName = iconMap[route.name] ?? 'ellipse-outline';
        return <Ionicons name={iconName} color={color} size={size} />;
      },
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Games" component={GamesNavigator} options={{ headerShown: false }} />
    <Tab.Screen
      name="Bucket"
      component={BucketListScreen}
      options={{ title: 'Bucket List', tabBarLabel: 'Bucket List' }}
    />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const RootNavigator = () => {
  const { firebaseUser, initializing } = useAuth();
  const { isActiveCouple } = useCouple();

  if (initializing) {
    return <LoadingView />;
  }

  if (!firebaseUser) {
    return <AuthNavigator />;
  }

  return (
    <RootStack.Navigator
      key={isActiveCouple ? 'main' : 'pairing'}
      screenOptions={{ headerShown: false }}
    >
      {isActiveCouple ? (
        <RootStack.Screen name="Main" component={MainTabs} />
      ) : (
        <RootStack.Screen name="Pairing" component={PairingScreen} />
      )}
    </RootStack.Navigator>
  );
};

export const AppNavigator = () => (
  <NavigationContainer theme={navTheme}>
    <RootNavigator />
  </NavigationContainer>
);
