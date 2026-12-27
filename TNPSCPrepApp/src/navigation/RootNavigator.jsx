import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { ChartBarIcon } from '../components/Illustrations';
import { SplashScreen } from '../screens/SplashScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { TestSetupScreen } from '../screens/TestSetupScreen';
import { PrepareScreen } from '../screens/PrepareScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { QuizScreen } from '../screens/QuizScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { TopicQuestionsScreen } from '../screens/TopicQuestionsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { theme } = useApp();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 8,
          paddingTop: 6,
          elevation: 8,
        },
        tabBarItemStyle: {
          borderRadius: 16,
          marginHorizontal: 6,
          marginVertical: 2,
        },
        tabBarActiveBackgroundColor: theme.primarySoft,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 1,
        },
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Profile') {
            return <ChartBarIcon size={size - 2} color={color} />;
          }
          const map = {
            Dashboard: 'home',
            Test: 'test',
            Prepare: 'prepare',
          };
          return (
            <Icon
              name={map[route.name]}
              size={size - 2}
              color={color}
              strokeWidth={2.1}
            />
          );
        },
      })}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Prepare"
        component={PrepareScreen}
        options={{ tabBarLabel: 'Learn' }}
      />
      <Tab.Screen
        name="Test"
        component={TestSetupScreen}
        options={{ tabBarLabel: 'Practice' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Progress' }}
      />
    </Tab.Navigator>
  );
}

export const RootNavigator = () => {
  const { user, theme } = useApp();
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return (
      <>
        <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
        <SplashScreen onFinish={() => setShowSplash(false)} />
      </>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Quiz" component={QuizScreen} />
            <Stack.Screen name="Result" component={ResultScreen} />
            <Stack.Screen
              name="TopicQuestions"
              component={TopicQuestionsScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
