// Support both MySQL and PostgreSQL based on environment
const dbType = process.env.DB_TYPE || 'mysql';

let db, dbConfig;

if (dbType === 'postgresql') {
    const { Pool } = require('pg');
    
    dbConfig = {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    };
    
    db = new Pool(dbConfig);
    
    // Add execute method for compatibility
    db.execute = async (sql, params = []) => {
        // Convert MySQL ? placeholders to PostgreSQL $1, $2, etc.
        let paramIndex = 1;
        const pgSql = sql.replace(/\?/g, () => `$${paramIndex++}`);
        
        const result = await db.query(pgSql, params);
        return [result.rows, result.fields];
    };
} else {
    const mysql = require("mysql2/promise");
    
    dbConfig = {
        host: process.env.DB_HOST || "db",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "juzuu24",
        database: process.env.DB_NAME || "user",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    };
    
    db = mysql.createPool(dbConfig);
}


(async () => {
    try {
        const connection = await db.getConnection(); 
        console.log("Connected to MySQL database");
        connection.release(); 
    } catch (err) {
        console.error("Database connection failed:", err);
    }
})();


async function executeQuery(sql, values = []) {
    try {
        const [results] = await db.execute(sql, values);
        return results;
    } catch (err) {
        console.error("Query Execution Error:", err);
        throw err;
    }
}


module.exports = {
    db,
    dbConfig,
    executeQuery,
};
