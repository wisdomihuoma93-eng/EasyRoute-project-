import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    RefreshControl
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import FilterTabs from "../components/FilterTabs";
import RouteCard from "../components/RouteCard";
import { useRouter, useLocalSearchParams } from "expo-router";
import { PlansService } from "../../shared/data/plans.service";

export default function AllRoutesSearchScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ from?: string, to?: string, date?: string }>();

    const [routes, setRoutes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    const from = params.from || "LHR";
    const to = params.to || "DPS";
    const date = params.date || "15 Dec, 2025";

    useEffect(() => {
        fetchRoutes();
    }, [from, to]);

    const fetchRoutes = async () => {
        setIsLoading(true);
        setError("");
        try {
            const data = await PlansService.searchRoutes({ from, to, type: 'flight' });
            setRoutes(data);
        } catch (err) {
            console.error(err);
            setError("Failed to find available routes. Please try again.");
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        fetchRoutes();
    };

    const handleViewMap = (route: any) => {
        router.push({
            pathname: '/feature/search/screens/map-search',
            params: { routeData: JSON.stringify(route) }
        });
    };

    const handleSelectRoute = async (route: any) => {
        setIsLoading(true);
        try {
            const userPlans = await PlansService.getUserPlans();
            let targetPlanId = userPlans[0]?._id || userPlans[0]?.id;

            if (!targetPlanId) {
                const newPlan = await PlansService.createPlan({
                    title: `Trip to ${to}`,
                    destination: to,
                    startDate: new Date().toISOString(),
                    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                    budget: 1000,
                    activities: [],
                    status: 'upcoming'
                });
                targetPlanId = newPlan._id || newPlan.id;
            }

            // Create the booking
            await PlansService.createBooking(targetPlanId, {
                type: route.type,
                details: {
                    operator: route.operator,
                    time: route.time,
                    duration: route.duration,
                    price: route.price,
                },
                departureLocation: { name: from },
                arrivalLocation: { name: to },
                departureTime: new Date(),
                status: 'confirmed'
            });

            // Success Navigation
            router.push('/feature/bookings');
        } catch (err) {
            console.error("Booking failed:", err);
            setError("Failed to book route. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#F8FAFC]">
            <StatusBar barStyle="dark-content" />

            {/* Header Section */}
            <View className="px-6 py-4">
                <Text style={{ fontSize: wp(6) }} className="font-[Outfit-Bold] text-slate-900">Available Routes</Text>
                <Text style={{ fontSize: wp(3.8) }} className="text-slate-400 font-[Outfit-Medium]">{from} ➔ {to} • {date}</Text>
            </View>

            {/* Filter Tabs */}
            <FilterTabs />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 150, flexGrow: 1 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#003580" />
                }
            >
                {isLoading && !refreshing ? (
                    <View className="flex-1 items-center justify-center p-20">
                        <ActivityIndicator size="large" color="#003580" />
                        <Text className="mt-4 font-[Outfit-Medium] text-slate-400">Discovering best routes...</Text>
                    </View>
                ) : error ? (
                    <View className="flex-1 items-center justify-center p-10">
                        <Text className="text-red-500 font-[Outfit-Bold] text-center">{error}</Text>
                        <TouchableOpacity onPress={fetchRoutes} className="mt-4 bg-[#003580] px-6 py-2 rounded-xl">
                            <Text className="text-white font-[Outfit-Bold]">Retry</Text>
                        </TouchableOpacity>
                    </View>
                ) : routes.length > 0 ? (
                    routes.map((item, index) => (
                        <RouteCard
                            key={item.id}
                            id={item.id}
                            type={item.type as any}
                            time={item.time}
                            from={item.from}
                            to={item.to}
                            operator={item.operator}
                            price={item.price}
                            isRecommended={item.recommended}
                            statusText={item.reliability || item.warning || item.duration}
                            statusType={item.reliability ? 'success' : item.warning ? 'warning' : 'neutral'}
                            delay={index * 150}
                            onSelect={() => handleSelectRoute(item)}
                            onViewMap={() => handleViewMap(item)}
                        />
                    ))
                ) : (
                    <View className="flex-1 items-center justify-center p-10">
                        <MaterialCommunityIcons name="airplane-off" size={60} color="#CBD5E1" />
                        <Text className="text-slate-800 font-[Outfit-Bold] text-lg mt-4">No Routes Found</Text>
                        <Text className="text-slate-400 font-[Outfit-Medium] text-center mt-2">
                            We couldn't find any routes for this trip. Try different cities or dates.
                        </Text>
                    </View>
                )}

            </ScrollView>

            <View className="absolute bottom-10 w-full px-4 bg-[#F8FAFC]/80 p-3">
                {/* Footer Action */}
                <TouchableOpacity
                    onPress={() => router.push({
                        pathname: '/feature/search/screens/compare-routes',
                        params: {
                            from,
                            to,
                            routes: JSON.stringify(routes)
                        }
                    })}
                    className="mt-2 py-4 bg-white rounded-2xl items-center flex-row justify-center border border-slate-200 shadow-sm"
                >
                    <MaterialCommunityIcons name="compare" size={20} color="#475569" />
                    <Text style={{ fontSize: wp(3.8) }} className="text-slate-600 font-[Outfit-Bold] ml-2">All Routes</Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
}
