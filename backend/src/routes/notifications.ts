import { Router, Response } from 'express';
import pool from '../config/database';
import { AuthRequest, authenticate } from '../middleware/auth';
import logger from '../config/logger';

const router = Router();

// GET /api/notifications
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '20', unread_only } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    let where = 'WHERE user_id = $1';
    const params: (string | number | boolean)[] = [req.user!.userId];

    if (unread_only === 'true') {
      where += ' AND is_read = false';
    }

    params.push(parseInt(limit as string));
    const limitIdx = params.length;
    params.push(offset);
    const offsetIdx = params.length;

    const result = await pool.query(
      `SELECT * FROM notifications ${where} ORDER BY created_at DESC LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      params
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user!.userId]
    );

    res.json({
      success: true,
      data: {
        notifications: result.rows,
        unread_count: parseInt(countResult.rows[0].count),
      },
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// PUT /api/notifications/:id/read
router.put('/:id/read', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user!.userId]
    );
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    logger.error('Mark notification read error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// PUT /api/notifications/read-all
router.put('/read-all', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = true WHERE user_id = $1',
      [req.user!.userId]
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    logger.error('Mark all read error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /api/notifications (admin create)
router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { user_id, title, message, type, channel } = req.body;
    const result = await pool.query(
      'INSERT INTO notifications (user_id, title, message, type, channel) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [user_id, title, message, type || 'info', channel || 'in_app']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    logger.error('Create notification error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
