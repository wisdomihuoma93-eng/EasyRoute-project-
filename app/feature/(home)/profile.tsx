import React, { useState, useEffect } from "react";
import {
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Image,
    StatusBar,
    RefreshControl,
    ActivityIndicator,
} from "react-native";
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp
} from "react-native-responsive-screen";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { MotiView, MotiText } from "moti";
import { useRouter } from "expo-router";
import { useAuth } from "../shared/data/AuthContext";
import { PlansService } from "../shared/data/plans.service";
import * as Location from "expo-location";

interface SettingsItemProps {
    icon: any;
    label: string;
    value?: string;
    isLast?: boolean;
    onPress?: () => void;
    showChevron?: boolean;
    iconColor?: string;
}

const SettingsItem = ({ icon, label, value, isLast, onPress, showChevron = true, iconColor = "#003580" }: SettingsItemProps) => (
    <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        className={`flex-row items-center py-4 ${!isLast ? 'border-b border-slate-50' : ''}`}
    >
        <View className="w-10 h-10 rounded-xl bg-slate-50 items-center justify-center">
            <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <Text style={{ fontSize: wp(4) }} className="flex-1 ml-4 font-[Outfit-Medium] text-slate-700">{label}</Text>
        {value && <Text style={{ fontSize: wp(3.5) }} className="mr-2 text-slate-400 font-[Outfit-Medium]">{value}</Text>}
        {showChevron && <Feather name="chevron-right" size={18} color="#CBD5E1" />}
    </TouchableOpacity>
);

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const router = useRouter();

    const [bookingCount, setBookingCount] = useState<number | null>(null);
    const [countryName, setCountryName] = useState<string | null>(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fadeInUp = (delay: number) => ({
        from: { opacity: 0, translateY: 20 },
        animate: { opacity: 1, translateY: 0 },
        transition: { type: 'timing', duration: 800, delay } as const,
    });

    useEffect(() => {
        loadProfileStats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        loadProfileStats().finally(() => setRefreshing(false));
    };

    const loadProfileStats = async () => {
        setStatsLoading(true);
        try {
            const bookings = await PlansService.getBookings();
            setBookingCount(Array.isArray(bookings) ? bookings.length : 0);

            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
                const [geo] = await Location.reverseGeocodeAsync({
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude,
                });
                if (geo?.country) setCountryName(geo.country);
            }
        } catch (err) {
            console.warn('Profile stats load failed:', err);
        } finally {
            setStatsLoading(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        router.replace('/feature/auth/screens/login');
    };

    return (
        <View className="flex-1 bg-[#F8FAFC]">
            <StatusBar barStyle="dark-content" backgroundColor={"transparent"} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: hp(12) }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#003580"
                        colors={["#003580"]}
                    />
                }
            >
                {/* Profile Header */}
                <View className="bg-white px-6 pt-16 pb-8 rounded-b-3xl border-b border-slate-50 shadow-sm shadow-slate-100">
                    <MotiView {...fadeInUp(100)} className="items-center">
                        <View className="relative">
                            {user?.avatar ? (
                                <Image
                                    source={{ uri: user.avatar }}
                                    style={{ width: wp(24), height: wp(24) }}
                                    className="rounded-full border-4 border-slate-100"
                                />
                            ) : (
                                <View
                                    style={{ width: wp(24), height: wp(24) }}
                                    className="rounded-full bg-slate-100 items-center justify-center border-4 border-slate-200"
                                >
                                    <Ionicons name="person" size={wp(14)} color="#CBD5E1" />
                                </View>
                            )}
                            <TouchableOpacity
                                onPress={() => router.push('/feature/profile/routes/PersonalInformation')}
                                className="absolute bottom-0 right-0 bg-[#003580] p-2 rounded-full border-2 border-white"
                            >
                                <Feather name="edit-2" size={14} color="white" />
                            </TouchableOpacity>
                        </View>

                        <Text style={{ fontSize: wp(6) }} className="font-[Outfit-Bold] text-slate-900 mt-4">
                            {user?.name || 'Voyager'}
                        </Text>
                        <Text style={{ fontSize: wp(3.5) }} className="text-slate-400 font-[Outfit-Medium]">
                            {user?.email || 'voyager@example.com'}
                        </Text>
                        {user?.phone ? (
                            <Text style={{ fontSize: wp(3.5) }} className="text-slate-400 font-[Outfit-Medium] mt-1">
                                {user?.phone}
                            </Text>
                        ) : null}
                        {countryName ? (
                            <View className="flex-row items-center mt-2">
                                <Ionicons name="location-outline" size={14} color="#94A3B8" />
                                <Text style={{ fontSize: wp(3.2) }} className="text-slate-400 font-[Outfit-Medium] ml-1">
                                    {countryName}
                                </Text>
                            </View>
                        ) : null}
                    </MotiView>

                    {/* Real Stats Grid */}
                    <MotiView
                        {...fadeInUp(200)}
                        className="flex-row justify-between mt-8 bg-slate-50 rounded-3xl p-5"
                    >
                        <View className="items-center flex-1">
                            {statsLoading ? (
                                <ActivityIndicator size="small" color="#003580" />
                            ) : (
                                <Text style={{ fontSize: wp(5) }} className="font-[Outfit-Bold] text-[#003580]">
                                    {bookingCount ?? 0}
                                </Text>
                            )}
                            <Text style={{ fontSize: wp(3) }} className="text-slate-500 font-[Outfit-Medium]">Bookings</Text>
                        </View>
                        <View className="w-[1] h-full bg-slate-200" />
                        <View className="items-center flex-1">
                            {statsLoading ? (
                                <ActivityIndicator size="small" color="#003580" />
                            ) : (
                                <Text style={{ fontSize: wp(5) }} className="font-[Outfit-Bold] text-[#003580]">
                                    {countryName ? '1' : '0'}
                                </Text>
                            )}
                            <Text style={{ fontSize: wp(3) }} className="text-slate-500 font-[Outfit-Medium]">Countries</Text>
                        </View>
                        <View className="w-[1] h-full bg-slate-200" />
                        <View className="items-center flex-1">
                            <Text style={{ fontSize: wp(5) }} className="font-[Outfit-Bold] text-[#003580]">
                                {countryName || '—'}
                            </Text>
                            <Text style={{ fontSize: wp(3) }} className="text-slate-500 font-[Outfit-Medium]">Location</Text>
                        </View>
                    </MotiView>
                </View>

                {/* Settings Section */}
                <View className="px-6 mt-6">
                    <MotiText
                        {...fadeInUp(300)}
                        style={{ fontSize: wp(4.5) }}
                        className="font-[Outfit-Bold] text-slate-900 mb-4"
                    >
                        Account Settings
                    </MotiText>

                    <MotiView
                        {...fadeInUp(400)}
                        className="bg-white rounded-3xl px-4 border border-slate-100 shadow-sm shadow-slate-100"
                    >
                        <SettingsItem
                            icon="person-outline"
                            label="Personal Information"
                            onPress={() => router.push('/feature/profile/routes/PersonalInformation')}
                        />
                        <SettingsItem
                            icon="notifications-outline"
                            label="Notifications"
                            value="On"
                            onPress={() => router.push('/feature/profile/routes/NotificationsScreen')}
                        />
                        <SettingsItem
                            icon="shield-checkmark-outline"
                            label="Privacy & Security"
                            onPress={() => router.push('/feature/profile/routes/PrivacySecurity')}
                        />
                        <SettingsItem icon="card-outline" label="Payment Methods" isLast />
                    </MotiView>

                    {/* Logout Button */}
                    <MotiView {...fadeInUp(500)}>
                        <TouchableOpacity
                            onPress={handleLogout}
                            activeOpacity={0.8}
                            className="mt-8 flex-row items-center justify-center bg-red-50 py-4 rounded-2xl border border-red-100"
                        >
                            <MaterialCommunityIcons name="logout" size={20} color="#EF4444" />
                            <Text style={{ fontSize: wp(4) }} className="ml-2 font-[Outfit-Bold] text-red-500">Log Out</Text>
                        </TouchableOpacity>

                        <Text style={{ fontSize: wp(3) }} className="text-center text-slate-300 font-[Outfit-Medium] mt-6">
                            Version 1.0.4 (Build 2026)
                        </Text>
                    </MotiView>
                </View>
            </ScrollView>
        </View>
    );
}