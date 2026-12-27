
const db = require('../services/db');

const Job = {

    tableName: 'jobs',

    async search(query, data) {
        const [result] = await db.query(query, data);
        return result;
    }
}

module.exports = Job;