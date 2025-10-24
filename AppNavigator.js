import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Button, View } from 'react-native';

// Auth Screens
import PhoneVerificationScreen from './screens/auth/PhoneVerificationScreen';
import CompleteProfileScreen from './screens/auth/CompleteProfileScreen';

// Onboarding Screens
import ArchetypeSelectionScreen from './screens/onboarding/ArchetypeSelectionScreen';
import HustleGoalScreen from './screens/onboarding/HustleGoalScreen';
import SkillTreeScreen from './screens/onboarding/SkillTreeScreen';

// Main App Screens
import GigMapScreen from './screens/main/GigMapScreen';
import ArenaScreen from './screens/main/ArenaScreen';
import WalletScreen from './screens/main/WalletScreen';
import ProfileScreen from './screens/main/ProfileScreen';
import ReferralScreen from './screens/main/ReferralScreen';
import WithdrawReferralScreen from './screens/main/WithdrawReferralScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator({ route }) {
  const { token, userId } = route.params || {};
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'GigMap') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Arena') {
            iconName = focused ? 'game-controller' : 'game-controller-outline';
          } else if (route.name === 'Wallet') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#ff6b35',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: '#1a1a1a',
          borderTopColor: '#333',
        },
        headerStyle: {
          backgroundColor: '#1a1a1a',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen
        name="GigMap"
        component={GigMapScreen}
        options={{ title: 'Gig Map' }}
      />
      <Tab.Screen
        name="Arena"
        component={ArenaScreen}
        options={{ title: 'Arena Games' }}
      />
      <Tab.Screen
        name="Wallet"
        component={WalletScreen}
        options={{ title: 'My Wallet' }}
      />
      <Tab.Screen name="Profile" options={{ title: 'Profile' }}>
        {(props) => <ProfileScreen {...props} token={token} userId={userId} />}
      </Tab.Screen>
      <Tab.Screen name="Referral" options={{ title: 'Refer & Earn',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'people' : 'people-outline'}
              size={size}
              color={color}
            />
          )
        }}>
        {(props) => <ReferralScreen {...props} token={token} userId={userId} />}
        </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="PhoneVerification"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#1a1a1a',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          cardStyle: { backgroundColor: '#1a1a1a' }
        }}
      >
        {/* Auth Stack */}
        <Stack.Screen
          name="PhoneVerification"
          component={PhoneVerificationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CompleteProfile"
          component={CompleteProfileScreen}
          options={{ title: 'Complete Profile' }}
        />

        {/* Onboarding Stack */}
        <Stack.Screen
          name="Onboarding"
          component={ArchetypeSelectionScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="HustleGoal"
          component={HustleGoalScreen}
          options={{ title: 'Set Your Goal' }}
        />
        <Stack.Screen
          name="SkillTree"
          component={SkillTreeScreen}
          options={{ title: 'Unlock Skills' }}
        />

        {/* Main App */}
        <Stack.Screen
          name="MainApp"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Referrals"
          component={ReferralScreen}
          options={{ title: 'Your Referrals' }}
        />
        <Stack.Screen
          name="WithdrawReferral"
          component={WithdrawReferralScreen}
          options={{ title: 'Withdraw Earnings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}