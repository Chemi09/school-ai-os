import { Router, Response } from 'express';
import pool from '../config/database';
import { UserRole } from '../types';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';
import logger from '../config/logger';

const router = Router();

// ━━━━ ACADEMIC YEARS ━━━━

router.get('/years', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { school_id } = req.query;
    const sid = school_id || req.user?.schoolId;
    const result = await pool.query(
      'SELECT * FROM academic_years WHERE school_id = $1 ORDER BY start_date DESC',
      [sid]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get academic years error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/years', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, start_date, end_date, school_id, is_current } = req.body;
    const sid = school_id || req.user?.schoolId;

    if (is_current) {
      await pool.query('UPDATE academic_years SET is_current = false WHERE school_id = $1', [sid]);
    }

    const result = await pool.query(
      'INSERT INTO academic_years (name, start_date, end_date, school_id, is_current) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, start_date, end_date, sid, is_current || false]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create academic year error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ━━━━ CLASSES ━━━━

router.get('/classes', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { school_id, academic_year_id } = req.query;
    const sid = school_id || req.user?.schoolId;
    let query = 'SELECT c.*, t.first_name as teacher_first_name, t.last_name as teacher_last_name FROM classes c LEFT JOIN users t ON c.teacher_id = t.id WHERE c.school_id = $1';
    const params: string[] = [sid as string];

    if (academic_year_id) {
      params.push(academic_year_id as string);
      query += ` AND c.academic_year_id = $${params.length}`;
    }

    query += ' ORDER BY c.level, c.name';
    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get classes error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/classes', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, level, school_option, school_id, academic_year_id, capacity, teacher_id } = req.body;
    const sid = school_id || req.user?.schoolId;

    const result = await pool.query(
      'INSERT INTO classes (name, level, school_option, school_id, academic_year_id, capacity, teacher_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, level, school_option, sid, academic_year_id, capacity || 50, teacher_id]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create class error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ━━━━ COURSES ━━━━

router.get('/courses', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { class_id } = req.query;
    const result = await pool.query(
      `SELECT co.*, t.first_name as teacher_first_name, t.last_name as teacher_last_name, cl.name as class_name
       FROM courses co
       LEFT JOIN users t ON co.teacher_id = t.id
       LEFT JOIN classes cl ON co.class_id = cl.id
       WHERE co.class_id = $1
       ORDER BY co.name`,
      [class_id]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get courses error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/courses', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, code, coefficient, class_id, teacher_id, max_grade } = req.body;
    const result = await pool.query(
      'INSERT INTO courses (name, code, coefficient, class_id, teacher_id, max_grade) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, code, coefficient || 1, class_id, teacher_id, max_grade || 20]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create course error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ━━━━ GRADES ━━━━

router.get('/grades', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { student_id, course_id, period, class_id } = req.query;
    let query = `SELECT g.*, co.name as course_name, co.coefficient, co.max_grade as course_max,
                 u.first_name as student_first_name, u.last_name as student_last_name
                 FROM grades g
                 JOIN courses co ON g.course_id = co.id
                 JOIN users u ON g.student_id = u.id
                 WHERE 1=1`;
    const params: string[] = [];

    if (student_id) {
      params.push(student_id as string);
      query += ` AND g.student_id = $${params.length}`;
    }
    if (course_id) {
      params.push(course_id as string);
      query += ` AND g.course_id = $${params.length}`;
    }
    if (period) {
      params.push(period as string);
      query += ` AND g.period = $${params.length}`;
    }
    if (class_id) {
      params.push(class_id as string);
      query += ` AND co.class_id = $${params.length}`;
    }

    query += ' ORDER BY u.last_name, co.name';
    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get grades error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/grades', authenticate, authorize(UserRole.TEACHER, UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { student_id, course_id, period, value, max_value, comment } = req.body;
    const result = await pool.query(
      'INSERT INTO grades (student_id, course_id, period, value, max_value, comment, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [student_id, course_id, period, value, max_value || 20, comment, req.user?.userId]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create grade error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ━━━━ ATTENDANCE ━━━━

router.get('/attendance', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { class_id, date, student_id } = req.query;
    let query = `SELECT a.*, u.first_name, u.last_name
                 FROM attendance a JOIN users u ON a.student_id = u.id
                 WHERE 1=1`;
    const params: string[] = [];

    if (class_id) {
      params.push(class_id as string);
      query += ` AND a.class_id = $${params.length}`;
    }
    if (date) {
      params.push(date as string);
      query += ` AND a.date = $${params.length}`;
    }
    if (student_id) {
      params.push(student_id as string);
      query += ` AND a.student_id = $${params.length}`;
    }

    query += ' ORDER BY u.last_name';
    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get attendance error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/attendance', authenticate, authorize(UserRole.TEACHER, UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records)) {
      res.status(400).json({ success: false, error: 'Records array is required' });
      return;
    }

    const results = [];
    for (const record of records) {
      const result = await pool.query(
        `INSERT INTO attendance (student_id, class_id, date, status, note, recorded_by)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT DO NOTHING
         RETURNING *`,
        [record.student_id, record.class_id, record.date, record.status, record.note, req.user?.userId]
      );
      if (result.rows.length > 0) results.push(result.rows[0]);
    }

    res.status(201).json({ success: true, data: results });
  } catch (error) {
    logger.error('Create attendance error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ━━━━ SCHEDULES ━━━━

router.get('/schedules', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { class_id } = req.query;
    const result = await pool.query(
      `SELECT s.*, co.name as course_name, t.first_name as teacher_first_name, t.last_name as teacher_last_name
       FROM schedules s
       JOIN courses co ON s.course_id = co.id
       LEFT JOIN users t ON co.teacher_id = t.id
       WHERE s.class_id = $1
       ORDER BY s.day_of_week, s.start_time`,
      [class_id]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get schedules error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/schedules', authenticate, authorize(UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { class_id, course_id, day_of_week, start_time, end_time, room } = req.body;
    const result = await pool.query(
      'INSERT INTO schedules (class_id, course_id, day_of_week, start_time, end_time, room) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [class_id, course_id, day_of_week, start_time, end_time, room]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create schedule error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
