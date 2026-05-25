import pg from 'pg';
const { Client } = pg;

async function clearDB() {
  const client = new Client({
    connectionString: "postgresql://postgres:postgres123@localhost:5432/safelink"
  });
  await client.connect();
  console.log("Connected");
  await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  console.log("Schema public dropped and recreated.");
  await client.end();
}
clearDB().catch(console.error);
