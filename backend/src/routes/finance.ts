import { Router, Response } from 'express';
import pool from '../config/database';
import { UserRole } from '../types';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';
import logger from '../config/logger';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ━━━━ FEES ━━━━

router.get('/fees', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { student_id, school_id, status, page = '1', limit = '20' } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const params: (string | number)[] = [];
    let where = 'WHERE 1=1';

    if (student_id) {
      params.push(student_id as string);
      where += ` AND f.student_id = $${params.length}`;
    }

    const sid = school_id || req.user?.schoolId;
    if (sid) {
      params.push(sid as string);
      where += ` AND f.school_id = $${params.length}`;
    }

    if (status) {
      params.push(status as string);
      where += ` AND f.status = $${params.length}`;
    }

    params.push(parseInt(limit as string));
    const limitIdx = params.length;
    params.push(offset);
    const offsetIdx = params.length;

    const result = await pool.query(
      `SELECT f.*, u.first_name as student_first_name, u.last_name as student_last_name,
       ay.name as academic_year_name
       FROM fees f
       JOIN users u ON f.student_id = u.id
       JOIN academic_years ay ON f.academic_year_id = ay.id
       ${where}
       ORDER BY f.due_date DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      params
    );

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM fees f ${where}`,
      params.slice(0, -2)
    );

    res.json({
      success: true,
      data: {
        fees: result.rows,
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      },
    });
  } catch (error) {
    logger.error('Get fees error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/fees', authenticate, authorize(UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { student_id, school_id, academic_year_id, type, description, total_amount, currency, due_date } = req.body;
    const sid = school_id || req.user?.schoolId;

    const result = await pool.query(
      `INSERT INTO fees (student_id, school_id, academic_year_id, type, description, total_amount, currency, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [student_id, sid, academic_year_id, type, description, total_amount, currency || 'USD', due_date]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create fee error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ━━━━ PAYMENTS ━━━━

router.get('/payments', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fee_id, status, page = '1', limit = '20' } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const params: (string | number)[] = [];
    let where = 'WHERE 1=1';

    if (fee_id) {
      params.push(fee_id as string);
      where += ` AND p.fee_id = $${params.length}`;
    }
    if (status) {
      params.push(status as string);
      where += ` AND p.status = $${params.length}`;
    }

    params.push(parseInt(limit as string));
    const limitIdx = params.length;
    params.push(offset);
    const offsetIdx = params.length;

    const result = await pool.query(
      `SELECT p.*, f.type as fee_type, f.total_amount as fee_total,
       u.first_name as student_first_name, u.last_name as student_last_name
       FROM payments p
       JOIN fees f ON p.fee_id = f.id
       JOIN users u ON f.student_id = u.id
       ${where}
       ORDER BY p.paid_at DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      params
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    logger.error('Get payments error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/payments', authenticate, authorize(UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fee_id, amount, currency, method, reference, notes } = req.body;
    const receiptNumber = `REC-${Date.now()}-${uuidv4().slice(0, 8).toUpperCase()}`;

    const result = await pool.query(
      `INSERT INTO payments (fee_id, amount, currency, method, reference, receipt_number, status, confirmed_by, notes)
       VALUES ($1, $2, $3, $4, $5, $6, 'confirmed', $7, $8) RETURNING *`,
      [fee_id, amount, currency || 'USD', method || 'cash', reference, receiptNumber, req.user?.userId, notes]
    );

    // Update fee paid amount and status
    await pool.query(
      `UPDATE fees SET paid_amount = paid_amount + $1,
       status = CASE
         WHEN paid_amount + $1 >= total_amount THEN 'paid'::fee_status
         WHEN paid_amount + $1 > 0 THEN 'partial'::fee_status
         ELSE status
       END
       WHERE id = $2`,
      [amount, fee_id]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create payment error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ━━━━ FINANCIAL STATS ━━━━

router.get('/stats', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN, UserRole.ACCOUNTANT), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sid = req.query.school_id || req.user?.schoolId;
    let schoolFilter = '';
    const params: string[] = [];

    if (sid) {
      params.push(sid as string);
      schoolFilter = ` AND f.school_id = $${params.length}`;
    }

    const [totalRevenue, pendingFees, paidFees, overdueCount] = await Promise.all([
      pool.query(`SELECT COALESCE(SUM(paid_amount), 0) as total FROM fees f WHERE 1=1${schoolFilter}`, params),
      pool.query(`SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total FROM fees f WHERE status != 'paid'${schoolFilter}`, params),
      pool.query(`SELECT COUNT(*) FROM fees f WHERE status = 'paid'${schoolFilter}`, params),
      pool.query(`SELECT COUNT(*) FROM fees f WHERE status = 'overdue'${schoolFilter}`, params),
    ]);

    res.json({
      success: true,
      data: {
        total_revenue: parseFloat(totalRevenue.rows[0].total),
        pending_fees: parseFloat(pendingFees.rows[0].total),
        paid_count: parseInt(paidFees.rows[0].count),
        overdue_count: parseInt(overdueCount.rows[0].count),
      },
    });
  } catch (error) {
    logger.error('Get financial stats error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
