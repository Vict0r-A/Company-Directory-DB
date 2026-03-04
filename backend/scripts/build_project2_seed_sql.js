const fs = require('fs');

const sourcePath = '/Applications/XAMPP/xamppfiles/htdocs/project2/database/companydirectory.sql';
const outputPath = '/Applications/XAMPP/xamppfiles/htdocs/Company-Directory/backend/scripts/import_project2_seed.sql';
const adminHash = '$2a$10$QvbNd9SRIZe/NlOq3jpCiOjFVmHiG38PqvQvaz6Yb8QsooJOpGCkS';

const source = fs.readFileSync(sourcePath, 'utf8');

function extractTuples(table) {
  const pattern = new RegExp('INSERT INTO `' + table + '`[^]*?VALUES\\s*([\\s\\S]*?);', 'm');
  const match = source.match(pattern);
  if (!match) {
    throw new Error(`Could not find INSERT tuples for table: ${table}`);
  }

  return match[1]
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('('))
    .join('\n')
    .replace(/\\'/g, "''");
}

const locationValues = extractTuples('location');
const departmentValues = extractTuples('department');
const personnelValues = extractTuples('personnel');

const sql = `-- Seed starter data from project2 companydirectory.sql into PostgreSQL schema
BEGIN;

WITH src_location(id, name) AS (
VALUES
${locationValues}
)
INSERT INTO location(name)
SELECT s.name
FROM src_location s
WHERE NOT EXISTS (
  SELECT 1 FROM location l WHERE lower(l.name) = lower(s.name)
);

WITH src_department(id, name, location_id) AS (
VALUES
${departmentValues}
)
INSERT INTO department(name)
SELECT s.name
FROM src_department s
WHERE NOT EXISTS (
  SELECT 1 FROM department d WHERE lower(d.name) = lower(s.name)
);

WITH src_location(id, name) AS (
VALUES
${locationValues}
),
src_department(id, name, location_id) AS (
VALUES
${departmentValues}
),
src_personnel(id, first_name, last_name, job_title, email, department_id) AS (
VALUES
${personnelValues}
)
INSERT INTO customer(
  age,
  department_id,
  email,
  failed_login_attempts,
  gender,
  location_id,
  lockout_until,
  name,
  password,
  profile_image_id,
  role
)
SELECT
  30 AS age,
  d.id AS department_id,
  sp.email,
  0 AS failed_login_attempts,
  'MALE' AS gender,
  l.id AS location_id,
  NULL AS lockout_until,
  concat(sp.first_name, ' ', sp.last_name) AS name,
  '${adminHash}' AS password,
  NULL AS profile_image_id,
  'STAFF' AS role
FROM src_personnel sp
JOIN src_department sd ON sd.id = sp.department_id
LEFT JOIN department d ON lower(d.name) = lower(sd.name)
LEFT JOIN src_location sl ON sl.id = sd.location_id
LEFT JOIN location l ON lower(l.name) = lower(sl.name)
WHERE lower(sp.email) <> lower('admin@gmail.com')
  AND NOT EXISTS (
    SELECT 1 FROM customer c WHERE lower(c.email) = lower(sp.email)
  );

COMMIT;
`;

fs.writeFileSync(outputPath, sql);
console.log(`Generated ${outputPath}`);
