// Support both MySQL and PostgreSQL based on environment
const dbType = process.env.DB_TYPE || 'mysql';

let db;

if (dbType === 'postgresql') {
    const { Pool } = require('pg');
    
    db = new Pool({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    });
    
    // Wrapper to make PostgreSQL work with existing MySQL-style queries
    const originalQuery = db.query.bind(db);
    db.query = (sql, params, callback) => {
        if (typeof params === 'function') {
            callback = params;
            params = [];
        }
        
        // Convert MySQL ? placeholders to PostgreSQL $1, $2, etc.
        let paramIndex = 1;
        const pgSql = sql.replace(/\?/g, () => `$${paramIndex++}`);
        
        originalQuery(pgSql, params || [])
            .then(result => callback(null, result.rows))
            .catch(err => callback(err));
    };
} else {
    const mysql = require("mysql2");
    
    db = mysql.createPool({
        host: process.env.DB_HOST || "db",
        port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
    });
}

// Check DB connection
db.getConnection((err, connection) => {
    if (err) {
        console.error("❌ Database connection failed:", err.message);
    } else {
        console.log("✅ Connected to MySQL database");
        connection.release();
    }
});

module.exports = db;
