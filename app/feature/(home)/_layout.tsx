import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";

const TabIcon = ({
    name,
    focused,
}: {
    name: any;
    focused: boolean;
}) => {
    return (
        <View style={styles.container}>
            <Ionicons
                name={name}
                size={24}
                color={focused ? "#1A1A1A" : "#94A3B8"}
            />
        </View>
    );
};

export default function UsersLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: "#1A1A1A",
                tabBarInactiveTintColor: "#94A3B8",
                tabBarShowLabel: true,
                tabBarStyle: {
                    backgroundColor: "#FFFFFF",
                    borderTopWidth: 1,
                    borderTopColor: "#F1F5F9",
                    height: Platform.OS === "ios" ? 100 : 105,
                    paddingBottom: Platform.OS === "ios" ? 30 : 10,
                    paddingTop: 10,
                    // Subtle shadow for standard elevation
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.05,
                    shadowRadius: 3,
                    elevation: 5,
                },
                tabBarLabelStyle: {
                    fontFamily: "Outfit-Medium",
                    fontSize: 11,
                    marginTop: 0,
                },
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: "Home",
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            name={focused ? "home" : "home-outline"}
                            focused={focused}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="plan"
                options={{
                    title: "Plan",
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            name={focused ? "add-circle" : "add-circle-outline"}
                            focused={focused}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="bookings"
                options={{
                    title: "Bookings",
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            name={focused ? "calendar" : "calendar-outline"}
                            focused={focused}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            name={focused ? "person" : "person-outline"}
                            focused={focused}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        justifyContent: "center",
    },
});