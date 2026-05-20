import { Router, Response } from 'express';
import pool from '../config/database';
import { UserRole } from '../types';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';
import logger from '../config/logger';

const router = Router();

// GET /api/schools
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '20', search } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const params: (string | number)[] = [];
    let where = 'WHERE 1=1';

    if (search) {
      params.push(`%${search}%`);
      where += ` AND (name ILIKE $${params.length} OR code ILIKE $${params.length} OR city ILIKE $${params.length})`;
    }

    params.push(parseInt(limit as string));
    const limitIdx = params.length;
    params.push(offset);
    const offsetIdx = params.length;

    const result = await pool.query(
      `SELECT * FROM schools ${where} ORDER BY created_at DESC LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      params
    );

    const countResult = await pool.query(`SELECT COUNT(*) FROM schools ${where}`, params.slice(0, -2));

    res.json({
      success: true,
      data: {
        schools: result.rows,
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      },
    });
  } catch (error) {
    logger.error('Get schools error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /api/schools
router.post('/', authenticate, authorize(UserRole.SUPER_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, code, address, city, province, phone, email, type } = req.body;
    if (!name || !code) {
      res.status(400).json({ success: false, error: 'Name and code are required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO schools (name, code, address, city, province, phone, email, type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, code, address, city, province, phone, email, type || 'secondaire']
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create school error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/schools/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM schools WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'School not found' });
      return;
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Get school error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// PUT /api/schools/:id
router.put('/:id', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, address, city, province, phone, email, type, is_active } = req.body;
    const result = await pool.query(
      `UPDATE schools SET name = COALESCE($1, name), address = COALESCE($2, address),
       city = COALESCE($3, city), province = COALESCE($4, province), phone = COALESCE($5, phone),
       email = COALESCE($6, email), type = COALESCE($7, type), is_active = COALESCE($8, is_active)
       WHERE id = $9 RETURNING *`,
      [name, address, city, province, phone, email, type, is_active, req.params.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'School not found' });
      return;
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Update school error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/schools/:id/stats
router.get('/:id/stats', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.params.id;
    const [students, teachers, classes, revenue] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users WHERE school_id = $1 AND role = $2 AND is_active = true', [schoolId, 'student']),
      pool.query('SELECT COUNT(*) FROM users WHERE school_id = $1 AND role = $2 AND is_active = true', [schoolId, 'teacher']),
      pool.query('SELECT COUNT(*) FROM classes WHERE school_id = $1', [schoolId]),
      pool.query('SELECT COALESCE(SUM(paid_amount), 0) as total FROM fees WHERE school_id = $1', [schoolId]),
    ]);

    res.json({
      success: true,
      data: {
        total_students: parseInt(students.rows[0].count),
        total_teachers: parseInt(teachers.rows[0].count),
        total_classes: parseInt(classes.rows[0].count),
        total_revenue: parseFloat(revenue.rows[0].total),
      },
    });
  } catch (error) {
    logger.error('Get school stats error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
