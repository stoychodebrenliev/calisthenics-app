

import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, Pressable, Modal, Alert } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './screens/homeScreen';
import SkillsScreen from './screens/skillsScreen';
import ProgressScreen from './screens/progressScreen';
import ProfileScreen from './screens/profileScreen';
import WelcomeScreen from './screens/welcomeScreen';
import RegisterScreen from './screens/registerScreen';
import LoginScreen from './screens/loginScreen';
import SkillDetailsScreen from './screens/skillDetailsScreen';
import ProgressionDetailsScreen from './screens/progressionDetailsScreen';
import AddWorkoutScreen from './screens/addWorkoutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const appTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#E8C76A',
    background: '#121212',
    card: '#121212',
    text: '#F5F5F5',
    border: '#333333',
  },
};

function MainTabs({ navigation }) {

  const [profileMenuVisible, setProfileMenuVisible] = useState(false);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Logout failed', error.message);
      return;
    }
  }

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          tabBarIcon: () => <View />,

          headerShown: false,
          tabBarPosition: 'bottom',
          tabBarActiveTintColor: '#E8C76A',
          tabBarInactiveTintColor: '#F5F5F5',

          tabBarStyle: {
            backgroundColor: '#242424',
            borderTopWidth: 0,
            borderRadius: 18,
            marginHorizontal: 16,
            marginBottom: 25,
            height: 50,
            elevation: 0,
            shadowOpacity: 0,
            paddingTop: 0,
            paddingBottom: 0,
          },

          tabBarLabelStyle: {
            fontSize: 14,
            fontWeight: '600',
            textTransform: 'none',
            position: 'absolute',
            top: 15,
            left: 0,
            right: 0,
            lineHeight: 20,
            textAlign: 'center',
          },

          tabBarItemStyle: {
            paddingBottom: 0,
          },

          sceneStyle: {
            backgroundColor: '#121212',
          },
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Skills" component={SkillsScreen} />
        <Tab.Screen name="Progress" component={ProgressScreen} />

        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              setProfileMenuVisible(true);
            },
          }}
        />
      </Tab.Navigator>

      <Modal
        transparent={true}
        visible={profileMenuVisible}
        animationType="fade"
        onRequestClose={() => setProfileMenuVisible(false)}
      >
        <View style={{ flex: 1 }}>
          <Pressable
            style={{ flex: 1 }}
            onPress={() => setProfileMenuVisible(false)}
          />

          <View style={{
            position: 'absolute',
            bottom: 85,
            right: 10,
            backgroundColor: '#1F1F1F',
            padding: 15,
            borderRadius: 10,
            borderWidth: 1,
            borderColorL: '#383838',
          }}>
            <Pressable
              onPress={() => {
                setProfileMenuVisible(false);
                navigation.navigate('ProfileDetails');
              }}
            >
              <Text style={{ color: '#F5F5F5' }}>
                My Profile
              </Text>
            </Pressable>

            <Pressable onPress={handleLogout}>
              <Text style={{ color: '#e65643', marginTop: 15 }}>
                Log Out
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

export default function App() {

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return null;
  }

  return (
    <KeyboardProvider>
      <SafeAreaProvider>
        <StatusBar style="light" />

        <NavigationContainer theme={appTheme}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>

            {session ? (
              <>
                <Stack.Screen
                  name="MainTabs"
                  component={MainTabs}
                />
                
                <Stack.Screen
                  name="ProfileDetails"
                  component={ProfileScreen}
                />

                <Stack.Screen
                  name="SkillDetails"
                  component={SkillDetailsScreen}
                />

                <Stack.Screen
                  name="ProgressionDetails"
                  component={ProgressionDetailsScreen}
                />

                <Stack.Screen
                  name="AddWorkout"
                  component={AddWorkoutScreen}
                />
              </>
            ) : (
              <>
                <Stack.Screen
                  name="Welcome"
                  component={WelcomeScreen}
                />

                <Stack.Screen
                  name="Register"
                  component={RegisterScreen}
                />

                <Stack.Screen
                  name="Login"
                  component={LoginScreen}
                />
              </>
            )}

          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </KeyboardProvider>
  );
}
