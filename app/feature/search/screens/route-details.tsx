import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Dimensions, NativeSyntheticEvent, NativeScrollEvent, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { Image } from 'expo-image';
import { useToast } from 'react-native-toast-notifications';
import { PlansService } from '../../shared/data/plans.service';

const { width } = Dimensions.get('window');

const FLIGHT_IMAGES = [
    'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1542296332-2e4473faf563?q=80&w=1000&auto=format&fit=crop',
    'https://i.pinimg.com/736x/0b/d3/d4/0bd3d45fd094f1eaf0776d95ff815028.jpg',
    'https://i.pinimg.com/736x/69/07/32/690732f1e892946e4bd1ece346011e16.jpg',
    'https://i.pinimg.com/736x/67/a9/5e/67a95eb3146b3690e392c914c6aa401e.jpg'
];

const TRAIN_IMAGES = [
    'https://i.pinimg.com/736x/f4/f7/df/f4f7dfd2da1597a34b2b206556333712.jpg',
    'https://i.pinimg.com/736x/2b/85/68/2b856846358463584635846358463584.jpg',
    'https://i.pinimg.com/736x/56/ec/94/56ec94822c3c07f9dc37b7e70db22bd9.jpg',
    'https://i.pinimg.com/1200x/9b/15/d0/9b15d018dbec13c8340b2065ed8a517e.jpg',
    'https://i.pinimg.com/736x/4d/0f/bc/4d0fbc67a505a15661a7a7e9ee9faf70.jpg'
];

const BUS_IMAGES = [
    'https://i.pinimg.com/1200x/c0/07/c5/c007c5b09eb00ea20af7df549489d018.jpg',
    'https://i.pinimg.com/736x/f2/e4/67/f2e467f893e9cb305ef50924f25656ab.jpg',
    'https://i.pinimg.com/1200x/47/6e/fa/476efa6ac7f0dffd6f3cfddb6278bdf4.jpg',
    'https://i.pinimg.com/1200x/39/f6/09/39f609a048052463a7f43acfa40f88f5.jpg',
];
export default function RouteDetailsScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const toast = useToast();
    const [activeIndex, setActiveIndex] = useState(0);
    const [carouselImages, setCarouselImages] = useState<string[]>([]);
    const [isBooking, setIsBooking] = useState(false);

    const routesStr = typeof params.route === 'string' ? params.route : '{}';
    let route: any = {};
    try {
        route = JSON.parse(routesStr);
    } catch (e) {
        console.error("Failed to parse route for details");
    }

    React.useEffect(() => {
        let baseImages = FLIGHT_IMAGES;
        if (route.type === 'train') baseImages = TRAIN_IMAGES;
        else if (route.type === 'bus') baseImages = BUS_IMAGES;

        // Randomize
        const shuffled = [...baseImages].sort(() => 0.5 - Math.random());
        setCarouselImages(shuffled.slice(0, 3));
    }, [routesStr]);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        setActiveIndex(Math.round(index));
    };

    const handleBookNow = async () => {
        setIsBooking(true);
        try {
            const booking = await PlansService.placeBooking({
                type: route.type || 'flight',
                operator: route.operator,
                from: route.from,
                to: route.to,
                price: route.price,
                duration: route.duration,
            });
            toast.show('Booking confirmed! 🎉', { type: 'success' });
            router.push({
                pathname: '/feature/search/screens/booking-details',
                params: {
                    id: booking._id || booking.id,
                    type: booking.vehicleType || route.type,
                    operator: booking.operator || route.operator,
                    from: booking.departureLocation?.name || route.from,
                    to: booking.arrivalLocation?.name || route.to,
                    date: new Date(booking.departureTime).toLocaleDateString(),
                    time: new Date(booking.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    seat: booking.seatNumber || 'Auto-assigned',
                    travelClass: booking.travelClass || 'Economy',
                    status: booking.status || 'Confirmed',
                }
            });
        } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || 'Failed to place booking';
            toast.show(msg, { type: 'danger' });
        } finally {
            setIsBooking(false);
        }
    };

    const handleViewInMap = () => {
        router.push({
            pathname: '/feature/search/screens/map-search',
            params: { routeData: JSON.stringify(route) }
        });
    };

    return (
        <View className="flex-1 bg-white">
            <StatusBar barStyle="light-content" />

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {/* Carousel */}
                <View className="relative">
                    <ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={handleScroll}
                        scrollEventThrottle={16}
                    >
                        {carouselImages.map((img, index) => (
                            <Image
                                key={index}
                                source={{ uri: img }}
                                style={{ width, height: hp(40) }}
                                contentFit="cover"
                            />
                        ))}
                    </ScrollView>

                    {/* Back Button */}
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="absolute top-14 left-6 w-10 h-10 bg-black/30 rounded-full items-center justify-center p-2"
                        style={{ backdropFilter: 'blur(10px)' }}
                    >
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>

                    {/* Pagination Indicators */}
                    <View className="absolute bottom-6 left-0 right-0 flex-row justify-center space-x-2">
                        {carouselImages.map((_, index) => (
                            <View
                                key={index}
                                className={`h-2 rounded-full transition-all ${index === activeIndex ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
                            />
                        ))}
                    </View>
                </View>

                {/* Details Section */}
                <View className="px-6 py-6 rounded-t-3xl bg-white -mt-5">
                    <View className="flex-row items-center justify-between mb-2">
                        <View className="flex-row items-center space-x-2">
                            <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center">
                                <MaterialCommunityIcons
                                    name={route.type === 'flight' ? 'airplane' : 'train'}
                                    size={20}
                                    color="#003580"
                                />
                            </View>
                            <View>
                                <Text className="font-[Outfit-Bold] text-2xl text-slate-900">{route.operator || 'Unknown Operator'}</Text>
                                <Text className="font-[Outfit-Medium] text-slate-400 capitalize">{route.type || 'Transport'}</Text>
                            </View>
                        </View>
                        <View className="items-end">
                            <Text className="font-[Outfit-Bold] text-2xl text-[#003580]">${route.price || '0'}</Text>
                            <Text className="font-[Outfit-Medium] text-slate-400 text-xs">Per Person</Text>
                        </View>
                    </View>

                    <View className="my-6 p-5 bg-[#F8FAFC] rounded-3xl border border-slate-100 flex-row items-center justify-between">
                        <View className="items-center">
                            <Ionicons name="time-outline" size={24} color="#0F172A" className="mb-2" />
                            <Text className="font-[Outfit-Bold] text-slate-900 mt-1">{route.time || '--:--'}</Text>
                            <Text className="font-[Outfit-Medium] text-slate-400 text-xs">Departure</Text>
                        </View>
                        <View className="h-10 w-[1px] bg-slate-200" />
                        <View className="items-center">
                            <Ionicons name="hourglass-outline" size={24} color="#0F172A" className="mb-2" />
                            <Text className="font-[Outfit-Bold] text-slate-900 mt-1">{route.duration || '-- hr'}</Text>
                            <Text className="font-[Outfit-Medium] text-slate-400 text-xs">Duration</Text>
                        </View>
                        <View className="h-10 w-[1px] bg-slate-200" />
                        <View className="items-center">
                            <Ionicons name="shield-checkmark-outline" size={24} color="#10B981" className="mb-2" />
                            <Text className="font-[Outfit-Bold] text-emerald-500 mt-1">{route.reliability || 'Good'}</Text>
                            <Text className="font-[Outfit-Medium] text-slate-400 text-xs">Reliability</Text>
                        </View>
                    </View>

                    <View className="mb-6">
                        <Text className="font-[Outfit-Bold] text-lg text-slate-900 mb-3">About this journey</Text>
                        <Text className="font-[Outfit-Medium] text-slate-500 leading-relaxed">
                            Experience a seamless journey with {route.operator}. This {route.type} route offers exceptional comfort and timely departures. Sit back, relax, and enjoy the beautiful views along the way.
                        </Text>
                    </View>

                    <View className="mb-20">
                        <Text className="font-[Outfit-Bold] text-lg text-slate-900 mb-3">Amenities</Text>
                        <View className="flex-row flex-wrap">
                            <View className="flex-row items-center mr-4 mb-3">
                                <Ionicons name="wifi" size={16} color="#0F172A" className="mr-2" />
                                <Text className="font-[Outfit-Medium] text-slate-600 ml-1">Free WiFi</Text>
                            </View>
                            <View className="flex-row items-center mr-4 mb-3">
                                <Ionicons name="cafe" size={16} color="#0F172A" className="mr-2" />
                                <Text className="font-[Outfit-Medium] text-slate-600 ml-1">Refreshments</Text>
                            </View>
                            <View className="flex-row items-center mr-4 mb-3">
                                <Ionicons name="battery-charging" size={16} color="#0F172A" className="mr-2" />
                                <Text className="font-[Outfit-Medium] text-slate-600 ml-1">Power Outlets</Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={handleViewInMap}
                        className="mb-24 py-4 rounded-2xl border border-slate-200 bg-white flex-row items-center justify-center shadow-sm shadow-slate-100"
                    >
                        <MaterialCommunityIcons name="map-search-outline" size={24} color="#003580" />
                        <Text className="font-[Outfit-Bold] text-slate-700 ml-2 text-[15px]">View on Interactive Map</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <View className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-50">
                <TouchableOpacity
                    onPress={handleBookNow}
                    disabled={isBooking}
                    className={`py-4 rounded-2xl items-center shadow-lg flex-row justify-center space-x-2 ${isBooking ? 'bg-slate-400' : 'bg-[#003580] shadow-[#003580]/30'}`}
                >
                    {isBooking ? (
                        <>
                            <ActivityIndicator size="small" color="white" />
                            <Text className="text-white font-[Outfit-Bold] text-lg ml-2">Confirming...</Text>
                        </>
                    ) : (
                        <>
                            <Text className="text-white font-[Outfit-Bold] text-lg">Book Now</Text>
                            <Ionicons name="arrow-forward" size={20} color="white" />
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}
