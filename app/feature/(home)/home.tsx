import React, { useState, useCallback } from "react";
import {
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Image,
    StatusBar,
    RefreshControl,
} from "react-native";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { MotiView, MotiText } from 'moti';
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";

import HomeHeader from "@/app/feature/shared/components/headers/HomeHeader";
import PlanYourJourneyCard from "../shared/components/cards/PlanYourJourneyCard";
import { PlansService } from "../shared/data/plans.service";
import { useAuth } from "../shared/data/AuthContext";

export default function HomeScreen() {
    const { user } = useAuth();
    const [recentTrip, setRecentTrip] = useState<any>(null);
    const [upcomingTrip, setUpcomingTrip] = useState<any>(null);
    const [refreshing, setRefreshing] = useState(false);

    const fadeInDown = (delay: number) => ({
        from: { opacity: 0, translateY: -20 },
        animate: { opacity: 1, translateY: 0 },
        transition: { type: 'timing', duration: 800, delay } as const,
    });

    const fadeInUp = (delay: number) => ({
        from: { opacity: 0, translateY: 20 },
        animate: { opacity: 1, translateY: 0 },
        transition: { type: 'timing', duration: 800, delay } as const,
    });

    // Auto-fetch on focus
    useFocusEffect(
        useCallback(() => {
            fetchTrips();
        }, [])
    );

    const fetchTrips = async () => {
        try {
            const [plans, bookings] = await Promise.all([
                PlansService.getUserPlans(),
                PlansService.getBookings()
            ]);

            const allTrips = [...plans, ...bookings].sort((a, b) =>
                new Date(b.startDate || b.bookingDate || b.createdAt).getTime() -
                new Date(a.startDate || a.bookingDate || a.createdAt).getTime()
            );

            const now = new Date();
            const recent = allTrips.find(t => new Date(t.startDate || t.bookingDate || t.createdAt) < now);
            setRecentTrip(recent);

            const coming = allTrips.find(t => new Date(t.startDate || t.bookingDate || t.createdAt) >= now);
            setUpcomingTrip(coming);
        } catch (error) {
            console.error("Failed to fetch trips for Home:", error);
        } finally {
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchTrips();
    };

    return (
        <View className="flex-1 bg-[#F8FAFC]">
            <MotiView {...fadeInDown(0)}>
                <HomeHeader />
            </MotiView>

            <View className="px-4 mb-20">
                <StatusBar barStyle="dark-content" backgroundColor="transparent" />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: hp(5) }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#003580"
                            colors={["#003580"]}
                        />
                    }
                >

                    <View>
                        <MotiText
                            {...fadeInUp(200)}
                            style={{ fontSize: wp(6) }}
                            className="font-[Outfit-Bold] text-slate-900"
                        >
                            Plan your next journey.
                        </MotiText>

                        <MotiView {...fadeInUp(300)}>
                            <PlanYourJourneyCard />
                        </MotiView>
                    </View>

                    <View style={{ marginTop: hp(4) }}>
                        <MotiView
                            {...fadeInUp(400)}
                            className="flex-row justify-between items-center mb-4"
                        >
                            <Text style={{ fontSize: wp(4.5) }} className="font-[Outfit-Bold] text-slate-900">Recent Trips</Text>
                            <TouchableOpacity activeOpacity={0.7}>
                                <Text style={{ fontSize: wp(3.5) }} className="text-[#003580] font-[Outfit-Bold]">View All</Text>
                            </TouchableOpacity>
                        </MotiView>

                        {recentTrip ? (
                            <MotiView
                                {...fadeInUp(500)}
                                style={{ padding: wp(3) }}
                                className="bg-white border border-slate-100 rounded-[15px] flex-row items-center mb-3 shadow-sm shadow-slate-100"
                            >
                                <Image
                                    source={{ uri: recentTrip.image || 'https://images.unsplash.com/photo-1537996194471-e657df975ab4' }}
                                    style={{ width: wp(14), height: wp(14) }}
                                    className="rounded-xl"
                                />
                                <View className="ml-4 flex-1">
                                    <Text style={{ fontSize: wp(3.8) }} className="font-[Outfit-Bold] text-slate-900">
                                        {recentTrip.destination ||
                                            `${recentTrip.departureLocation?.name || recentTrip.from || '?'} ➔ ${recentTrip.arrivalLocation?.name || recentTrip.to || '?'}`}
                                    </Text>
                                    <Text style={{ fontSize: wp(3) }} className="text-slate-400 font-[Outfit-Medium]">
                                        {new Date(recentTrip.startDate || recentTrip.bookingDate || recentTrip.createdAt).toLocaleDateString()} • {recentTrip.status}
                                    </Text>
                                    <View className="flex-row items-center mt-1">
                                        <View className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
                                        <Text style={{ fontSize: wp(2.8) }} className="text-emerald-500 font-[Outfit-Bold]">Recent</Text>
                                    </View>
                                </View>
                                <Ionicons name="chevron-forward" size={wp(4)} color="#CBD5E1" />
                            </MotiView>
                        ) : (
                            <MotiView
                                {...fadeInUp(500)}
                                className="bg-white border border-slate-100 rounded-[15px] p-5 items-center"
                            >
                                <Ionicons name="airplane-outline" size={32} color="#CBD5E1" />
                                <Text style={{ fontSize: wp(3.5) }} className="text-slate-400 font-[Outfit-Medium] mt-2">No trips yet. Start exploring!</Text>
                            </MotiView>
                        )}
                    </View>

                    <View style={{ marginTop: hp(3) }}>
                        <MotiText
                            {...fadeInUp(600)}
                            style={{ fontSize: wp(4.5) }}
                            className="font-[Outfit-Bold] text-slate-900 mb-4"
                        >
                            Upcoming Trip
                        </MotiText>

                        {upcomingTrip ? (
                            <MotiView
                                {...fadeInUp(700)}
                                style={{ padding: wp(4) }}
                                className="bg-white border border-slate-100 rounded-[15px] flex-row shadow-lg shadow-slate-200"
                            >
                                <Image
                                    source={{ uri: upcomingTrip.image || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb' }}
                                    style={{ width: wp(24), height: wp(24) }}
                                    className="rounded-3xl"
                                />
                                <View className="ml-4 flex-1 justify-center">
                                    <Text style={{ fontSize: wp(4.2) }} className="font-[Outfit-Bold] text-slate-900">
                                        {upcomingTrip.title ||
                                            `${upcomingTrip.departureLocation?.name || '?'} ➔ ${upcomingTrip.arrivalLocation?.name || '?'}`}
                                    </Text>
                                    <View className="bg-orange-50 self-start px-2 py-0.5 rounded-md mt-1">
                                        <Text style={{ fontSize: wp(2.8) }} className="text-orange-600 font-[Outfit-Bold]">Confirmed</Text>
                                    </View>
                                    <Text style={{ fontSize: wp(3) }} className="text-slate-400 font-[Outfit-Medium] mt-1">
                                        {new Date(upcomingTrip.startDate || upcomingTrip.bookingDate || upcomingTrip.createdAt).toLocaleDateString()}
                                    </Text>
                                </View>
                            </MotiView>
                        ) : (
                            <MotiView
                                {...fadeInUp(700)}
                                className="bg-white border border-slate-100 rounded-[15px] p-5 items-center"
                            >
                                <Ionicons name="calendar-outline" size={32} color="#CBD5E1" />
                                <Text style={{ fontSize: wp(3.5) }} className="text-slate-400 font-[Outfit-Medium] mt-2">No upcoming trips planned.</Text>
                            </MotiView>
                        )}
                    </View>
                </ScrollView>
            </View>
        </View>
    );
}