import { Tabs } from "expo-router";
import { Navigation, AudioLines, Wifi } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const AppLayout = () => {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      safeAreaInsets={{ bottom: insets.bottom + 16 }}
      screenOptions={{
        headerShown: false,
        freezeOnBlur: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Net Speed",
          tabBarLabel: "Net Speed",
          tabBarIcon: ({ color, size }) => <Wifi color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="decibel"
        options={{
          title: "Decibel Meter",
          tabBarLabel: "Decibel Meter",
          tabBarIcon: ({ color, size }) => <AudioLines color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="iss-tracker"
        options={{
          title: "ISS Tracker",
          tabBarLabel: "ISS Tracker",
          tabBarIcon: ({ color, size }) => (
            <Navigation color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
};

export default AppLayout;
