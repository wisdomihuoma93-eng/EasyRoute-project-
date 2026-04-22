import React, { useState } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, StatusBar,
    Image, Share, Alert, ActivityIndicator, Platform
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { MotiView } from 'moti';
import { useAuth } from '../../shared/data/AuthContext';
import { PlansService } from '../../shared/data/plans.service';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function BookingDetailsScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth();

    const id = typeof params.id === 'string' ? params.id : '';
    const type = typeof params.type === 'string' ? params.type : 'flight';
    const operator = typeof params.operator === 'string' ? params.operator : '';
    const from = typeof params.from === 'string' ? params.from : '';
    const to = typeof params.to === 'string' ? params.to : '';
    const date = typeof params.date === 'string' ? params.date : '';
    const time = typeof params.time === 'string' ? params.time : '10:00 AM';
    const seat = typeof params.seat === 'string' ? params.seat : 'Auto-assigned';
    const travelClass = typeof params.travelClass === 'string' ? params.travelClass : 'Economy';
    const status = typeof params.status === 'string' ? params.status : 'Confirmed';
    const confirmationRef = `VY-${id.substring(0, 6).toUpperCase()}`;

    const [isCancelling, setIsCancelling] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    // ─── Share ticket as text ───────────────────────────────────────────
    const handleShare = async () => {
        try {
            await Share.share({
                title: `Easy Route Ticket – ${from} ➔ ${to}`,
                message:
                    `🎫 Easy Route Digital Ticket\n\n` +
                    `Ref: ${confirmationRef}\n` +
                    `${operator} | ${type.toUpperCase()}\n` +
                    `From: ${from}  ➔  To: ${to}\n` +
                    `Date: ${date} at ${time}\n` +
                    `Seat: ${seat} | Class: ${travelClass}\n` +
                    `Passenger: ${user?.name || 'Voyager'}\n` +
                    `Status: ${status}\n\n` +
                    `Booked via Easy Route 🌍`,
            });
        } catch (error) {
            console.error(error);
        }
    };

    // ─── Generate & download PDF ────────────────────────────────────────
    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        try {
            const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; }
    body { background: #F8FAFC; padding: 40px; color: #0F172A; }
    .card { background: white; border-radius: 24px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.08); max-width: 600px; margin: 0 auto; }
    .header { background: #003580; padding: 32px; display: flex; justify-content: space-between; align-items: center; }
    .header h1 { color: white; font-size: 22px; font-weight: 700; }
    .header .badge { background: #10B981; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; }
    .route-row { display: flex; justify-content: space-between; align-items: center; padding: 32px; border-bottom: 1px solid #F1F5F9; }
    .city { font-size: 36px; font-weight: 800; color: #0F172A; }
    .city-label { font-size: 11px; color: #94A3B8; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
    .arrow { font-size: 28px; color: #CBD5E1; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
    .grid-item { padding: 20px 32px; border-bottom: 1px solid #F1F5F9; }
    .grid-item:nth-child(odd) { border-right: 1px solid #F1F5F9; }
    .label { font-size: 10px; color: #94A3B8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; }
    .value { font-size: 15px; font-weight: 700; color: #0F172A; }
    .qr-section { text-align: center; padding: 32px; border-top: 2px dashed #E2E8F0; }
    .qr-section img { width: 130px; height: 130px; }
    .ref { margin-top: 12px; font-size: 12px; color: #94A3B8; letter-spacing: 2px; font-weight: 700; }
    .footer { background: #F8FAFC; text-align: center; padding: 16px; font-size: 11px; color: #CBD5E1; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <p style="color:rgba(255,255,255,0.6);font-size:11px;text-transform:uppercase;letter-spacing:1px">Carrier</p>
        <h1>${operator || 'Easy Route'}</h1>
        <p style="color:rgba(255,255,255,0.5);font-size:12px;margin-top:4px">${type.toUpperCase()} TICKET</p>
      </div>
      <span class="badge">${status.toUpperCase()}</span>
    </div>

    <div class="route-row">
      <div>
        <div class="city">${from}</div>
        <div class="city-label">Origin</div>
      </div>
      <div class="arrow">✈</div>
      <div style="text-align:right">
        <div class="city">${to}</div>
        <div class="city-label">Destination</div>
      </div>
    </div>

    <div class="grid">
      <div class="grid-item"><div class="label">Date</div><div class="value">${date}</div></div>
      <div class="grid-item"><div class="label">Departure</div><div class="value">${time}</div></div>
      <div class="grid-item"><div class="label">Passenger</div><div class="value">${user?.name || 'Voyager'}</div></div>
      <div class="grid-item"><div class="label">Seat / Class</div><div class="value">${seat} • ${travelClass}</div></div>
    </div>

    <div class="qr-section">
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${confirmationRef}" />
      <div class="ref">TICKET ID: ${confirmationRef}</div>
    </div>

    <div class="footer">
      Generated by Easy Route • Valid for travel on stated date only
    </div>
  </div>
</body>
</html>`;

            const { uri } = await Print.printToFileAsync({ html, base64: false });

            const canShare = await Sharing.isAvailableAsync();
            if (canShare) {
                await Sharing.shareAsync(uri, {
                    mimeType: 'application/pdf',
                    dialogTitle: `Easy Route Ticket – ${confirmationRef}`,
                    UTI: 'com.adobe.pdf',
                });
            } else {
                Alert.alert('Saved', `Ticket PDF saved to: ${uri}`);
            }
        } catch (err: any) {
            Alert.alert('Error', err?.message || 'Failed to generate PDF');
        } finally {
            setIsDownloading(false);
        }
    };

    // ─── Cancel booking ─────────────────────────────────────────────────
    const handleCancelBooking = () => {
        Alert.alert(
            'Cancel Booking',
            `Are you sure you want to cancel your ${type} booking to ${to}? This cannot be undone.`,
            [
                { text: 'Keep Booking', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: async () => {
                        setIsCancelling(true);
                        try {
                            await PlansService.cancelBooking(id);
                            Alert.alert('Cancelled', 'Your booking has been cancelled.');
                            router.back();
                        } catch (err: any) {
                            Alert.alert('Error', err?.response?.data?.message || 'Failed to cancel booking');
                        } finally {
                            setIsCancelling(false);
                        }
                    }
                }
            ]
        );
    };

    const isCancelled = status?.toLowerCase() === 'cancelled';

    return (
        <View className="flex-1 bg-[#F8FAFC]">
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View className="px-6 pt-14 pb-4 flex-row items-center justify-between bg-white border-b border-slate-50">
                <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-full bg-slate-50">
                    <Ionicons name="chevron-back" size={24} color="#003580" />
                </TouchableOpacity>
                <Text className="font-[Outfit-Bold] text-lg text-slate-900">Digital Ticket</Text>
                <TouchableOpacity onPress={handleShare} className="w-10 h-10 items-center justify-center rounded-full bg-slate-50">
                    <Ionicons name="share-outline" size={22} color="#003580" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
                {/* Ticket Card */}
                <MotiView
                    from={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-[32px] shadow-xl shadow-slate-200 overflow-hidden border border-slate-100"
                >
                    {/* Carrier Header */}
                    <View className="bg-[#003580] p-6 flex-row items-center justify-between">
                        <View className="flex-row items-center">
                            <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center">
                                <FontAwesome5
                                    name={type === 'flight' ? 'plane' : type === 'train' ? 'train' : 'bus'}
                                    size={18}
                                    color="white"
                                />
                            </View>
                            <View className="ml-3">
                                <Text className="text-white/60 font-[Outfit-Medium] text-xs uppercase">Carrier</Text>
                                <Text className="text-white font-[Outfit-Bold] text-base">{operator || 'Easy Route'}</Text>
                            </View>
                        </View>
                        <View className="items-end">
                            <Text className="text-white/60 font-[Outfit-Medium] text-xs uppercase">Status</Text>
                            <View className={`px-2 py-0.5 rounded-full mt-1 ${isCancelled ? 'bg-red-400' : 'bg-emerald-400'}`}>
                                <Text className="text-white font-[Outfit-Bold] text-[10px] uppercase">{status}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Route */}
                    <View className="p-6">
                        <View className="flex-row items-center justify-between mb-8">
                            <View className="flex-1">
                                <Text className="text-slate-400 font-[Outfit-Bold] text-[10px] uppercase tracking-widest mb-1">Origin</Text>
                                <Text style={{ fontSize: wp(6) }} className="text-slate-900 font-[Outfit-Bold]">{from || '---'}</Text>
                            </View>
                            <View className="px-4 items-center">
                                <Ionicons
                                    name={type === 'flight' ? "airplane" : type === 'train' ? "train" : "bus"}
                                    size={24}
                                    color="#CBD5E1"
                                />
                            </View>
                            <View className="flex-1 items-end">
                                <Text className="text-slate-400 font-[Outfit-Bold] text-[10px] uppercase tracking-widest mb-1">Destination</Text>
                                <Text style={{ fontSize: wp(6) }} className="text-slate-900 font-[Outfit-Bold]">{to || '---'}</Text>
                            </View>
                        </View>

                        {/* Details Grid */}
                        <View className="flex-row flex-wrap border-t border-slate-50 pt-6">
                            <DetailItem icon="calendar" label="Date" value={date || '—'} />
                            <DetailItem icon="time" label="Departure" value={time} />
                            <DetailItem icon="person" label="Passenger" value={user?.name || 'Voyager'} />
                            <DetailItem icon="card" label="Seat / Class" value={`${seat} (${travelClass})`} />
                        </View>

                        {/* Dashed divider */}
                        <View className="flex-row items-center my-6">
                            <View className="w-6 h-6 rounded-full bg-[#F8FAFC] -ml-9 border border-slate-100" />
                            <View className="flex-1 h-[1px] border-t-2 border-dashed border-slate-100 mx-2" />
                            <View className="w-6 h-6 rounded-full bg-[#F8FAFC] -mr-9 border border-slate-100" />
                        </View>

                        {/* QR Code */}
                        <View className="items-center py-4">
                            <Image
                                source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${confirmationRef}` }}
                                style={{ width: 140, height: 140 }}
                                className="opacity-90"
                            />
                            <Text className="mt-4 font-[Outfit-Bold] text-slate-300 text-[10px] tracking-widest uppercase">
                                Ref: {confirmationRef}
                            </Text>
                        </View>
                    </View>
                </MotiView>

                {/* Action Buttons */}
                <View className="mt-6 space-y-3">
                    {/* Share button */}
                    <TouchableOpacity
                        onPress={handleShare}
                        className="bg-[#003580] py-4 rounded-2xl items-center shadow-lg shadow-blue-900/20 flex-row justify-center"
                    >
                        <Ionicons name="share-social-outline" size={20} color="white" />
                        <Text className="text-white font-[Outfit-Bold] text-base ml-2">Share Ticket</Text>
                    </TouchableOpacity>

                    {/* Download PDF */}
                    <TouchableOpacity
                        onPress={handleDownloadPDF}
                        disabled={isDownloading}
                        className="bg-white border border-slate-200 py-4 rounded-2xl items-center flex-row justify-center"
                    >
                        {isDownloading ? (
                            <ActivityIndicator size="small" color="#003580" />
                        ) : (
                            <>
                                <Ionicons name="document-text-outline" size={20} color="#003580" />
                                <Text className="text-[#003580] font-[Outfit-Bold] text-base ml-2">Download PDF Ticket</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    {/* Cancel booking */}
                    {!isCancelled && (
                        <TouchableOpacity
                            onPress={handleCancelBooking}
                            disabled={isCancelling}
                            className="border border-red-100 bg-red-50 py-4 rounded-2xl items-center flex-row justify-center"
                        >
                            {isCancelling ? (
                                <ActivityIndicator size="small" color="#EF4444" />
                            ) : (
                                <>
                                    <Ionicons name="close-circle-outline" size={20} color="#EF4444" />
                                    <Text className="text-red-500 font-[Outfit-Bold] text-base ml-2">Cancel Booking</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}
                </View>

                <TouchableOpacity
                    onPress={() => router.push('/feature/(home)/plan')}
                    className="mt-6 flex-row items-center justify-center space-x-2"
                >
                    <Ionicons name="help-circle-outline" size={20} color="#94A3B8" />
                    <Text className="text-slate-400 font-[Outfit-Medium]">Need help with this booking?</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

function DetailItem({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap, label: string, value: string }) {
    return (
        <View className="w-1/2 mb-6">
            <View className="flex-row items-center mb-1">
                <Ionicons name={`${icon}-outline` as any} size={14} color="#94A3B8" />
                <Text className="text-slate-400 font-[Outfit-Medium] text-[10px] uppercase ml-1.5">{label}</Text>
            </View>
            <Text className="text-slate-900 font-[Outfit-Bold] text-sm">{value}</Text>
        </View>
    );
}
