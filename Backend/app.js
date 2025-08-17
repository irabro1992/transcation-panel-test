require("dotenv").config(); // Load environment variables
const express = require("express");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const db = require("./utils/database");
const qbRoutes = require("./routes/qb");

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MySQL session store config using env
const sessionStore = new MySQLStore({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || '',
    expiration: 1000 * 60 * 60 * 2, // 2 hours
    createDatabaseTable: true,
    schema: {
        tableName: "sessions",
        columnNames: {
            session_id: "session_id",
            expires: "expires",
            data: "data"
        }
    }
});

// Session setup
app.use(session({
    key: "session_cookie_name",
    secret: process.env.SESSION_SECRET || "fallback_dev_secret_change_in_production",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 2, // 2 hours
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
    }
}));

// 🔹 Serve Static Files
app.use("/", express.static(path.join(__dirname, "public")));
app.use("/product", express.static("public/product"));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// 🔹 Middleware
const authMiddleware = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect("/");
    }
    next();
};


app.get("/", (req, res) => {
    res.render("logIn", { title: "Login for Admin", errorMessage: "" });
});


// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({ 
        status: "OK", 
        timestamp: new Date().toISOString(),
        service: "backend"
    });
});

app.get("/dashboard", authMiddleware, (req, res) => {
    res.render("dashboard", { title: "Dashboard", user: req.session.user });
});


app.get("/add-admin", (req, res) => {
    res.render("addAdmin", { title: "Add New Admin", errorMessage: "" });
});

app.use(qbRoutes);

app.post("/login", async (req, res) => {
    const { username, password } = req.body;
    const query = "SELECT * FROM users WHERE username = ?";

    try {
        const results = await new Promise((resolve, reject) => {
            db.query(query, [username], (err, results) => {
                if (err) reject(err);
                else resolve(results);
            });
        });

        if (results.length === 0) {
            return res.status(401).json({ message: "Username or password is incorrect" });
        }

        // Check if password_hash exists, if not it's plain text (migration needed)
        const user = results[0];
        let isValidPassword = false;

        if (user.password_hash) {
            // Use bcrypt for hashed passwords
            const bcrypt = require('bcrypt');
            isValidPassword = await bcrypt.compare(password, user.password_hash);
        } else if (user.password) {
            // Fallback for plain text passwords (should be migrated)
            isValidPassword = (password === user.password);
        }

        if (!isValidPassword) {
            return res.status(401).json({ message: "Username or password is incorrect" });
        }

        // 🔹 Save User Session
        req.session.user = {
            id: user.id,
            username: user.username,
            sessionID: req.sessionID
        };

        // 🔹 Redirect after login
        res.json({ message: "Login successful", redirect: "/dashboard" });

    } catch (err) {
        console.error("Database error:", err);
        return res.status(500).json({ message: "Server error. Please try again." });
    }
});


app.post("/api/add-admin", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Please fill in all the required information." });
    }

    try {
        const bcrypt = require('bcrypt');
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const query = "INSERT INTO users (username, password_hash) VALUES (?, ?)";
        
        await new Promise((resolve, reject) => {
            db.query(query, [username, hashedPassword], (err, result) => {
                if (err) reject(err);
                else resolve(result);
            });
        });

        res.json({ message: "New admin added successfully!" });
    } catch (err) {
        console.error("Database connection error:", err);
        return res.status(500).json({ message: "Database connection error" });
    }
});

// 🔹 Logout API
app.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
        }
        res.redirect("/");
    });
});

// 🔹 404 Page
app.use((req, res) => {
    res.status(404).render("404", { title: "404 Not Found" });
});

// 🔹 Start Server
app.listen(4100, () => {
    console.log("Server running on http://localhost:4000");
});
