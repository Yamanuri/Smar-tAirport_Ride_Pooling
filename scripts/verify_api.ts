import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:3000/api';

async function verify() {
    try {
        console.log("1. Creating User...");
        const userRes = await axios.post(`${BASE_URL}/users`, {
            name: "Verify User",
            email: `verify_${Date.now()}@test.com`
        });
        const userId = userRes.data.id;
        console.log("   User Created:", userId);

        console.log("2. Creating Cab...");
        const cabRes = await axios.post(`${BASE_URL}/cabs`, {
            driver_name: "Verify Driver",
            capacity: 4,
            location: { type: "Point", coordinates: [77.209, 28.613] }
        });
        const cabId = cabRes.data.id;
        console.log("   Cab Created:", cabId);

        console.log("3. Booking Ride...");
        const bookingRes = await axios.post(`${BASE_URL}/bookings`, {
            user_id: userId,
            source: { type: "Point", coordinates: [77.209, 28.613] },
            destination: { type: "Point", coordinates: [77.229, 28.633] },
            luggage_count: 1,
            detour_tolerance: 2
        });
        console.log("   Booking Created:", bookingRes.data.id);
        console.log("   Booking Status:", bookingRes.data.status);

        if (bookingRes.data.status === 'MATCHED') {
            console.log("✅ SUCCESS: Ride Matched immediately!");
        } else {
            console.log("⚠️  Note: Ride status is", bookingRes.data.status);
        }

    } catch (err: any) {
        console.error("❌ FAILED:");
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", JSON.stringify(err.response.data, null, 2));
        } else {
            console.error("Error Message:", err.message);
            console.error("Raw Error:", JSON.stringify(err, null, 2));
        }
    }
}

verify();
