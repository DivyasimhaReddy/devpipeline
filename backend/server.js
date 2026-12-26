require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Atlas Connected"))
    .catch((err) => console.error("MongoDB Connection Error:", err));

// Schema & Model to store calculation history
const calculationSchema = new mongoose.Schema({
    num1: Number,
    num2: Number,
    operator: String,
    result: mongoose.Schema.Types.Mixed,
    createdAt: { type: Date, default: Date.now }
});

const Calculation = mongoose.model("Calculation", calculationSchema);

app.get("/", (req, res) => {
    res.send("Calculator Backend Running");
});

app.post("/calculate", async (req, res) => {
    const { num1, num2, operator } = req.body;

    let result;

    switch (operator) {
        case "+":
            result = num1 + num2;
            break;
        case "-":
            result = num1 - num2;
            break;
        case "*":
            result = num1 * num2;
            break;
        case "/":
            result = num2 === 0 ? "Cannot divide by zero" : num1 / num2;
            break;
        default:
            return res.status(400).json({ error: "Invalid operator" });
    }

    try {
        // Save calculation to MongoDB
        const savedCalc = await Calculation.create({ num1, num2, operator, result });
        res.json({ result, id: savedCalc._id });
    } catch (error) {
        res.status(500).json({ error: "Failed to save calculation to database" });
    }
});

// Optional: Route to fetch past calculations
app.get("/history", async (req, res) => {
    try {
        const history = await Calculation.find().sort({ createdAt: -1 }).limit(10);
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch history" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
