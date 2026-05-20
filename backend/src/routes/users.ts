import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { UserRole } from '../types';
import { AuthRequest, authenticate, authorize } from '../middleware/auth';
import logger from '../config/logger';

const router = Router();

// GET /api/users
router.get('/', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.SCHOOL_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { role, school_id, page = '1', limit = '20', search } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const params: (string | number)[] = [];
    let where = 'WHERE 1=1';

    if (role) {
      params.push(role as string);
      where += ` AND u.role = $${params.length}`;
    }

    if (school_id) {
      params.push(school_id as string);
      where += ` AND u.school_id = $${params.length}`;
    } else if (req.user?.role === UserRole.SCHOOL_ADMIN && req.user.schoolId) {
      params.push(req.user.schoolId);
      where += ` AND u.school_id = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      where += ` AND (u.first_name ILIKE $${params.length} OR u.last_name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR u.username ILIKE $${params.length})`;
    }

    params.push(parseInt(limit as string));
    const limitIdx = params.length;
    params.push(offset);
    const offsetIdx = params.length;

    const result = await pool.query(
      `SELECT u.id, u.username, u.email, u.role, u.first_name, u.last_name, u.phone, u.avatar_url, u.school_id, u.is_active, u.last_login, u.created_at, s.name as school_name
       FROM users u LEFT JOIN schools s ON u.school_id = s.id
       ${where}
       ORDER BY u.created_at DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      params
    );

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM users u ${where}`,
      params.slice(0, -2)
    );

    res.json({
      success: true,
      data: {
        users: result.rows,
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      },
    });
  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/users/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.email, u.role, u.first_name, u.last_name, u.phone, u.avatar_url, u.school_id, u.language, u.theme, u.is_active, u.last_login, u.created_at, s.name as school_name
       FROM users u LEFT JOIN schools s ON u.school_id = s.id
       WHERE u.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// PUT /api/users/:id
router.put('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    if (req.user?.userId !== userId && req.user?.role !== UserRole.SUPER_ADMIN && req.user?.role !== UserRole.SCHOOL_ADMIN) {
      res.status(403).json({ success: false, error: 'Insufficient permissions' });
      return;
    }

    const { first_name, last_name, phone, language, theme } = req.body;
    const result = await pool.query(
      `UPDATE users SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name), phone = COALESCE($3, phone), language = COALESCE($4, language), theme = COALESCE($5, theme)
       WHERE id = $6
       RETURNING id, username, email, role, first_name, last_name, phone, avatar_url, school_id, language, theme, is_active`,
      [first_name, last_name, phone, language, theme, userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// PUT /api/users/:id/password
router.put('/:id/password', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    if (req.user?.userId !== userId && req.user?.role !== UserRole.SUPER_ADMIN) {
      res.status(403).json({ success: false, error: 'Insufficient permissions' });
      return;
    }

    const { current_password, new_password } = req.body;
    if (!new_password || new_password.length < 8) {
      res.status(400).json({ success: false, error: 'New password must be at least 8 characters' });
      return;
    }

    if (req.user?.userId === userId) {
      const user = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
      const valid = await bcrypt.compare(current_password, user.rows[0].password_hash);
      if (!valid) {
        res.status(400).json({ success: false, error: 'Current password is incorrect' });
        return;
      }
    }

    const hash = await bcrypt.hash(new_password, 12);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, userId]);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    logger.error('Update password error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// DELETE /api/users/:id
router.delete('/:id', authenticate, authorize(UserRole.SUPER_ADMIN), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await pool.query('UPDATE users SET is_active = false WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'User deactivated' });
  } catch (error) {
    logger.error('Delete user error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
