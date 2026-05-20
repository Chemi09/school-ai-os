import { Router, Response } from 'express';
import pool from '../config/database';
import { UserRole } from '../types';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';
import logger from '../config/logger';

const router = Router();

// GET /api/dashboard/stats
router.get('/stats', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const isSuperAdmin = req.user?.role === UserRole.SUPER_ADMIN;
    const schoolId = req.user?.schoolId;
    const schoolFilter = isSuperAdmin ? '' : ' AND school_id = $1';
    const params = isSuperAdmin ? [] : [schoolId];

    const queries = [
      pool.query(`SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = true${isSuperAdmin ? '' : ' AND school_id = $1'}`, params),
      pool.query(`SELECT COUNT(*) FROM users WHERE role = 'teacher' AND is_active = true${isSuperAdmin ? '' : ' AND school_id = $1'}`, params),
      pool.query(`SELECT COUNT(*) FROM users WHERE role = 'parent' AND is_active = true${isSuperAdmin ? '' : ' AND school_id = $1'}`, params),
      pool.query(`SELECT COALESCE(SUM(paid_amount), 0) as total FROM fees WHERE 1=1${schoolFilter}`, params),
      pool.query(`SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total FROM fees WHERE status != 'paid'${schoolFilter}`, params),
      isSuperAdmin
        ? pool.query('SELECT COUNT(*) FROM schools WHERE is_active = true')
        : pool.query(`SELECT COUNT(*) FROM classes WHERE school_id = $1`, params),
    ];

    const [students, teachers, parents, revenue, unpaid, countResult] = await Promise.all(queries);

    // Recent activity
    const recentActivity = await pool.query(
      `SELECT al.*, u.first_name, u.last_name, u.role
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC LIMIT 10`
    );

    // Attendance rate (last 30 days)
    const attendanceRate = await pool.query(
      `SELECT
        COUNT(CASE WHEN status = 'present' THEN 1 END)::float /
        NULLIF(COUNT(*)::float, 0) * 100 as rate
       FROM attendance
       WHERE date >= CURRENT_DATE - INTERVAL '30 days'`
    );

    res.json({
      success: true,
      data: {
        total_students: parseInt(students.rows[0].count),
        total_teachers: parseInt(teachers.rows[0].count),
        total_parents: parseInt(parents.rows[0].count),
        total_revenue: parseFloat(revenue.rows[0].total),
        unpaid_fees: parseFloat(unpaid.rows[0].total),
        total_schools_or_classes: parseInt(countResult.rows[0].count),
        attendance_rate: parseFloat(attendanceRate.rows[0].rate || '0'),
        recent_activity: recentActivity.rows,
      },
    });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/dashboard/charts/revenue
router.get('/charts/revenue', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN, UserRole.ACCOUNTANT), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT DATE_TRUNC('month', paid_at) as month, SUM(amount) as total
       FROM payments WHERE status = 'confirmed'
       GROUP BY DATE_TRUNC('month', paid_at)
       ORDER BY month DESC LIMIT 12`
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get revenue chart error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/dashboard/charts/attendance
router.get('/charts/attendance', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT date, status, COUNT(*) as count
       FROM attendance
       WHERE date >= CURRENT_DATE - INTERVAL '30 days'
       GROUP BY date, status
       ORDER BY date`
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get attendance chart error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/dashboard/announcements
router.get('/announcements', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT a.*, u.first_name as author_first_name, u.last_name as author_last_name
       FROM announcements a
       JOIN users u ON a.author_id = u.id
       WHERE (a.expires_at IS NULL OR a.expires_at > NOW())
       ORDER BY a.is_urgent DESC, a.published_at DESC
       LIMIT 10`
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get announcements error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /api/dashboard/announcements
router.post('/announcements', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, content, target_roles, is_global, is_urgent, expires_at } = req.body;
    const result = await pool.query(
      `INSERT INTO announcements (school_id, title, content, author_id, target_roles, is_global, is_urgent, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user?.schoolId, title, content, req.user?.userId, target_roles || '{}', is_global || false, is_urgent || false, expires_at]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create announcement error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
