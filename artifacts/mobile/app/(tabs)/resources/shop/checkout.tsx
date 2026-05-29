import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useCart } from "@/context/CartContext";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

const DEMO_USER_ID = "demo-user-1";

interface Address {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

const DEMO_ADDRESS: Address = {
  id: "addr-demo-1",
  label: "Home",
  name: "Priya Sharma",
  phone: "9876543210",
  line1: "12, MG Road, Koramangala",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560034",
};

function formatRupees(paise: number) {
  return `₹${(paise / 100).toFixed(0)}`;
}

export default function CheckoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    total: string;
    discount: string;
    shipping: string;
  }>();
  const totalPaise = parseInt(params.total ?? "0", 10);
  const discountPaise = parseInt(params.discount ?? "0", 10);
  const shippingPaise = parseInt(params.shipping ?? "0", 10);

  const { items, gstPaise, subtotalPaise, clearCart } = useCart();
  const [selectedAddress] = useState<Address>(DEMO_ADDRESS);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    setIsPlacingOrder(true);
    try {
      const checkoutRes = await fetch(`${API_BASE}/shop/orders/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": DEMO_USER_ID,
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            qty: item.qty,
            pricePaise: item.pricePaise,
            name: item.name,
            variantName: item.variantName,
            gstRate: item.gstRate,
          })),
          addressId: selectedAddress.id,
          discountPaise,
          shippingPaise,
        }),
      });

      if (!checkoutRes.ok) {
        const err = await checkoutRes.json();
        throw new Error(err.message ?? "Checkout failed");
      }

      const { orderId, razorpayOrderId } = await checkoutRes.json();

      if (razorpayOrderId) {
        // In production: open Razorpay sheet here
        // For demo: simulate payment success
        await simulatePayment(orderId, razorpayOrderId);
      } else {
        // No Razorpay configured: order is placed directly (COD / test mode)
        clearCart();
        router.replace(
          `/(tabs)/resources/shop/confirmation?orderId=${orderId}` as any,
        );
      }
    } catch (err: any) {
      Alert.alert("Order Failed", err.message ?? "Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const simulatePayment = async (orderId: string, razorpayOrderId: string) => {
    const verifyRes = await fetch(
      `${API_BASE}/shop/orders/${orderId}/verify-payment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": DEMO_USER_ID,
        },
        body: JSON.stringify({
          razorpayOrderId,
          razorpayPaymentId: `pay_test_${Date.now()}`,
          razorpaySignature: "test_signature",
          isTestMode: true,
        }),
      },
    );
    if (!verifyRes.ok) throw new Error("Payment verification failed");
    clearCart();
    router.replace(
      `/(tabs)/resources/shop/confirmation?orderId=${orderId}` as any,
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: Platform.OS === "web" ? 16 : insets.top,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Checkout
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: insets.bottom + 100 }}
      >
        {/* Order summary (collapsed) */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Order Summary
          </Text>
          {items.map((item) => (
            <View key={item.id} style={styles.summaryItem}>
              <Text style={[styles.summaryItemName, { color: colors.foreground }]} numberOfLines={1}>
                {item.name} · {item.variantName}
              </Text>
              <Text style={[styles.summaryItemQty, { color: colors.mutedForeground }]}>
                ×{item.qty}
              </Text>
              <Text style={[styles.summaryItemPrice, { color: colors.foreground }]}>
                {formatRupees(item.pricePaise * item.qty)}
              </Text>
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.foreground }]}>Total</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              {formatRupees(totalPaise)}
            </Text>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Delivery Address
            </Text>
            <Pressable onPress={() => setShowAddressForm(!showAddressForm)}>
              <Text style={{ color: colors.primary, fontWeight: "600", fontSize: 13 }}>
                Change
              </Text>
            </Pressable>
          </View>
          <View style={[styles.addressBox, { backgroundColor: colors.muted }]}>
            <View style={styles.addressRow}>
              <Feather name="map-pin" size={14} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.addressName, { color: colors.foreground }]}>
                  {selectedAddress.name} · {selectedAddress.label}
                </Text>
                <Text style={[styles.addressLine, { color: colors.mutedForeground }]}>
                  {selectedAddress.line1}
                  {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ""}
                </Text>
                <Text style={[styles.addressLine, { color: colors.mutedForeground }]}>
                  {selectedAddress.city}, {selectedAddress.state} – {selectedAddress.pincode}
                </Text>
                <Text style={[styles.addressLine, { color: colors.mutedForeground }]}>
                  {selectedAddress.phone}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Payment Info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Payment
          </Text>
          <View style={[styles.paymentRow, { backgroundColor: colors.muted }]}>
            <Feather name="credit-card" size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.paymentLabel, { color: colors.foreground }]}>
                Razorpay
              </Text>
              <Text style={[styles.paymentSub, { color: colors.mutedForeground }]}>
                UPI · Cards · Net Banking · Wallets
              </Text>
            </View>
            <Feather name="check-circle" size={16} color={colors.primary} />
          </View>
          <Text style={[styles.paymentNote, { color: colors.mutedForeground }]}>
            Secure 256-bit SSL encrypted payment via Razorpay
          </Text>
        </View>
      </ScrollView>

      {/* CTA */}
      <View
        style={[
          styles.ctaBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 8,
          },
        ]}
      >
        <View style={styles.ctaInfo}>
          <Text style={[styles.ctaLabel, { color: colors.mutedForeground }]}>
            Total payable
          </Text>
          <Text style={[styles.ctaTotal, { color: colors.foreground }]}>
            {formatRupees(totalPaise)}
          </Text>
        </View>
        <Pressable
          style={[
            styles.placeOrderBtn,
            { backgroundColor: colors.primary },
            isPlacingOrder && { opacity: 0.7 },
          ]}
          onPress={handlePlaceOrder}
          disabled={isPlacingOrder}
        >
          {isPlacingOrder ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderText}>Place Order →</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { padding: 2 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: "800" },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardTitle: { fontSize: 15, fontWeight: "800" },
  summaryItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryItemName: { flex: 1, fontSize: 13 },
  summaryItemQty: { fontSize: 13 },
  summaryItemPrice: { fontSize: 13, fontWeight: "700" },
  divider: { height: 1 },
  totalRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  totalLabel: { fontSize: 15, fontWeight: "800" },
  totalValue: { fontSize: 17, fontWeight: "800" },
  addressBox: { borderRadius: 12, padding: 12 },
  addressRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  addressName: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  addressLine: { fontSize: 12, lineHeight: 18 },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
  },
  paymentLabel: { fontSize: 14, fontWeight: "700" },
  paymentSub: { fontSize: 12 },
  paymentNote: { fontSize: 11, textAlign: "center" },
  ctaBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  ctaInfo: { flex: 1 },
  ctaLabel: { fontSize: 12 },
  ctaTotal: { fontSize: 20, fontWeight: "800" },
  placeOrderBtn: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    minWidth: 140,
  },
  placeOrderText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});
