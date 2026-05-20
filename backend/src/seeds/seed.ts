import bcrypt from 'bcryptjs';
import pool from '../config/database';
import logger from '../config/logger';
import { readFileSync } from 'fs';
import { join } from 'path';

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Run schema
    const schemaPath = join(__dirname, '../../../database/schema.sql');
    try {
      const schema = readFileSync(schemaPath, 'utf-8');
      await client.query(schema);
      logger.info('Schema applied successfully');
    } catch {
      logger.info('Schema already exists or could not be applied, continuing...');
    }

    // Create default school
    const schoolResult = await client.query(
      `INSERT INTO schools (name, code, address, city, province, phone, email, type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [
        'École AI School OS',
        'AIOS-001',
        'Avenue de la Paix, 123',
        'Kinshasa',
        'Kinshasa',
        '+243 999 000 000',
        'contact@aischoolos.cd',
        'secondaire',
      ]
    );
    const schoolId = schoolResult.rows[0].id;
    logger.info(`School created/updated: ${schoolId}`);

    // Create Super Admin
    const superAdminHash = await bcrypt.hash('michee@super2026!', 12);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role, first_name, last_name, school_id, language, theme)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (email) DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         username = EXCLUDED.username,
         role = EXCLUDED.role`,
      [
        'supermichee',
        'michee@super2026.com',
        superAdminHash,
        'super_admin',
        'Michée',
        'Super Admin',
        null,
        'fr',
        'dark',
      ]
    );
    logger.info('Super Admin account created: supermichee / michee@super2026.com');

    // Create School Admin
    const schoolAdminHash = await bcrypt.hash('michee@admin2026!', 12);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role, first_name, last_name, school_id, language, theme)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (email) DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         username = EXCLUDED.username,
         role = EXCLUDED.role,
         school_id = EXCLUDED.school_id`,
      [
        'adminmichee',
        'michee@admin2026.com',
        schoolAdminHash,
        'school_admin',
        'Michée',
        'School Admin',
        schoolId,
        'fr',
        'light',
      ]
    );
    logger.info('School Admin account created: adminmichee / michee@admin2026.com');

    // Create academic year
    await client.query(
      `INSERT INTO academic_years (name, start_date, end_date, is_current, school_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT DO NOTHING`,
      ['2025-2026', '2025-09-01', '2026-06-30', true, schoolId]
    );
    logger.info('Academic year 2025-2026 created');

    await client.query('COMMIT');
    logger.info('Database seeded successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Seed error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
