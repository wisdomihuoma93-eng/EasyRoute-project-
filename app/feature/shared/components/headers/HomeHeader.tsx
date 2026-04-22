import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Text,
    View,
    TouchableOpacity,
    Image,
} from "react-native";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useAuth } from "../../data/AuthContext";
import { useRouter } from "expo-router";

export default function HomeHeader() {
    const { user, logout } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await logout();
        router.replace("/feature/auth/screens/login");
    };

    return (
        <View>
            <View
                style={{ paddingTop: hp(7), paddingBottom: hp(2) }}
                className="px-6 flex-row justify-between items-center bg-white border-b border-slate-50"
            >
                <View className="flex-row items-center">
                    {user?.avatar ? (
                        <Image
                            source={{ uri: user.avatar }}
                            style={{ width: wp(10), height: wp(10) }}
                            className="rounded-full border border-slate-100"
                        />
                    ) : (
                        <View
                            style={{ width: wp(10), height: wp(10) }}
                            className="rounded-full bg-slate-100 items-center justify-center border border-slate-200"
                        >
                            <Ionicons name="person" size={wp(5.5)} color="#94A3B8" />
                        </View>
                    )}
                    <View className="ml-3">
                        <Text style={{ fontSize: wp(3) }} className="text-slate-400 font-[Outfit-Medium]">
                            Welcome back,
                        </Text>
                        <Text style={{ fontSize: wp(3.8) }} className="text-slate-900 font-[Outfit-Bold]">
                            {user?.name || 'User'}
                        </Text>
                    </View>
                </View>
                <View className="flex-row items-center space-x-3">
                    <TouchableOpacity
                        onPress={() => router.push('/feature/profile/routes/NotificationsScreen')}
                        style={{ width: wp(10), height: wp(10) }}
                        className="rounded-full bg-slate-50 items-center justify-center border border-slate-100"
                    >
                        <Ionicons name="notifications-outline" size={wp(5)} color="#1A1A1A" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleLogout}
                        style={{ width: wp(10), height: wp(10) }}
                        className="rounded-full bg-red-50 items-center justify-center border border-red-100 ml-2"
                    >
                        <Ionicons name="log-out-outline" size={wp(5)} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}