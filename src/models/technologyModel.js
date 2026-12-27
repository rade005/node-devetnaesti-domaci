
const db = require("../services/db")

const Technology =  {

    tableName: 'technologies',

    create(name) {
        db.execute("INSERT INTO technologies (name) VALUES (?)", [name]);
    },
}

module.exports = Technology;