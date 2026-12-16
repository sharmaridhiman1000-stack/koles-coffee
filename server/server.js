
const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");
require("dotenv").config();

const supabase = require("./supabase");

const app = express();

app.use(cors());
app.use(express.json({ limit: "20kb" }));

// KOLE'S COFFEE MENU AND SERVER-SIDE PRICES
const menu = {
    "Espresso": 160,
    "Cappuccino": 180,
    "Americano": 170,
    "Flat White": 190,
    "Spanish Latte": 220,
    "Caramel Macchiato": 240,
    "Vanilla Latte": 220,
    "Cafe Mocha": 230,
    "Cold Brew": 200,
    "Iced Americano": 180,
    "Iced Caramel Latte": 230,
    "Coffee Frappe": 250
};

// HOMEPAGE TEST
app.get("/", (req, res) => {
    res.send("KOLE'S COFFEE SERVER IS RUNNING!");
});

// SUPABASE CONNECTION TEST
app.get("/test-db", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("orders")
            .select("id")
            .limit(1);

        if (error) throw error;

        res.json({
            success: true,
            message: "KOLE'S COFFEE is connected to Supabase!",
            databaseResponse: data
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// PLACE CASH ON DELIVERY ORDER
app.post("/api/orders", async (req, res) => {
    try {
        const {
            customerName,
            customerPhone,
            deliveryAddress,
            orderNotes,
            items
        } = req.body;

        // VALIDATE CUSTOMER DETAILS
        if (
            typeof customerName !== "string" ||
            !customerName.trim() ||
            typeof customerPhone !== "string" ||
            !/^[0-9]{10}$/.test(customerPhone) ||
            typeof deliveryAddress !== "string" ||
            !deliveryAddress.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid customer and delivery details."
            });
        }

        // VALIDATE ORDER ITEMS
        if (!Array.isArray(items) || items.length === 0 || items.length > 12) {
            return res.status(400).json({
                success: false,
                message: "Your order must contain valid products."
            });
        }

        let total = 0;
        const orderItems = [];

        for (const item of items) {
            const name = Object.keys(menu).find(
    product => product.toLowerCase() ===
    String(item.name).trim().toLowerCase()
);

const quantity = item.quantity;

            if (
                typeof name !== "string" ||
                !Object.prototype.hasOwnProperty.call(menu, name) ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity in your order."
                });
            }

            const price = menu[name];

            total += price * quantity;

            orderItems.push({
                product_name: name,
                quantity: quantity,
                unit_price: price
            });
        }

        // GENERATE ORDER REFERENCE
        const orderNumber =
            "KOL-" + randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();

        // SAVE MAIN ORDER
        const { data: order, error: orderError } = await supabase
            .from("orders")
            .insert({
                order_number: orderNumber,
                customer_name: customerName.trim(),
                customer_phone: customerPhone,
                delivery_address: deliveryAddress.trim(),
                order_notes:
                    typeof orderNotes === "string"
                        ? orderNotes.trim().slice(0, 500)
                        : null,
                total_amount: total,
                payment_method: "COD",
                payment_status: "PENDING",
                order_status: "PLACED"
            })
            .select("id, order_number, total_amount")
            .single();

        if (orderError) throw orderError;

        // SAVE INDIVIDUAL PRODUCTS
        const itemsToSave = orderItems.map(item => ({
            ...item,
            order_id: order.id
        }));

        const { error: itemsError } = await supabase
            .from("order_items")
            .insert(itemsToSave);

        if (itemsError) {
            // Avoid leaving an incomplete order behind
            const { error: cleanupError } = await supabase
                .from("orders")
                .delete()
                .eq("id", order.id);

            if (cleanupError) {
                console.error("Order cleanup failed:", cleanupError.message);
            }

            throw itemsError;
        }

        // SEND CONFIRMATION TO FRONTEND
        res.status(201).json({
            success: true,
            message: "Your KOLE'S COFFEE order has been placed!",
            order: {
                orderId: order.order_number,
                total: order.total_amount,
                paymentMethod: "CASH ON DELIVERY",
                paymentStatus: "PENDING",
                orderStatus: "PLACED"
            }
        });

    } catch (error) {
        console.error("Order placement error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to place your order. Please try again."
        });
    }
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`KOLE'S COFFEE server running on port ${PORT}`);
});
