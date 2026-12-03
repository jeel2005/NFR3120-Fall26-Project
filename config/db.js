// CODE REFERENCES:
// - Exporting the database address from config/db.js with module.exports: CRUD_Part-1 example (config/db.js)
// - Address format mongodb://username:password@host/database (this one uses mongodb+srv:// for Atlas):
//   MongoDB slides and MongoDB_Cloud_Deployment.pdf
// - dotenv and process.env (reading the secret values from the .env file)

// dotenv reads the .env file and puts the values into process.env
require('dotenv').config();

let username = process.env.DB_USERNAME;
let password = process.env.DB_PASSWORD;
let host = process.env.DB_HOST;
let dbName = process.env.DB_NAME;

if (!username || !password || !host || !dbName)
{
  console.log('Database settings are missing. Check your .env file.');
}

let URI = 'mongodb+srv://' + username + ':' + password + '@' + host + '/' + dbName;

module.exports = { "URI": URI };
