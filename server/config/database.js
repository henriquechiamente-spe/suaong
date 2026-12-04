

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const conexao = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    ssl: undefined,
    flags: ['-FOUND_ROWS'],
    authPlugins: {
        mysql_clear_password: undefined
    },
    allowPublicKeyRetrieval: true
});

export default conexao;
