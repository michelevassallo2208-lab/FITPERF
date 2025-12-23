import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export default async function handler(req: any, res: any) {
  const { method, query, body } = req;
  const urlParts = req.url.split('?')[0].split('/');
  const path = urlParts[urlParts.length - 1];

  try {
    if (path === 'users') {
      if (method === 'GET') {
        const users = await sql`
          SELECT 
            id, 
            username, 
            password, 
            full_name AS "fullName", 
            role, 
            assigned_plan_id AS "assignedPlanId", 
            plan_history AS "planHistory", 
            goals 
          FROM users
        `;
        return res.status(200).json(users);
      }
      if (method === 'POST' || method === 'PUT') {
        const { id, username, password, fullName, role, assignedPlanId, planHistory, goals } = body;
        await sql`
          INSERT INTO users (id, username, password, full_name, role, assigned_plan_id, plan_history, goals)
          VALUES (${id}, ${username}, ${password}, ${fullName}, ${role}, ${assignedPlanId}, ${JSON.stringify(planHistory || [])}, ${goals})
          ON CONFLICT (id) DO UPDATE SET
            username = EXCLUDED.username,
            password = EXCLUDED.password,
            full_name = EXCLUDED.full_name,
            assigned_plan_id = EXCLUDED.assigned_plan_id,
            plan_history = EXCLUDED.plan_history,
            goals = EXCLUDED.goals
        `;
        return res.status(200).json({ success: true });
      }
      if (method === 'DELETE') {
        await sql`DELETE FROM users WHERE id = ${query.id}`;
        return res.status(200).json({ success: true });
      }
    }

    if (path === 'plans') {
      if (method === 'GET') {
        const plans = await sql`
          SELECT 
            id, 
            name, 
            description, 
            days, 
            created_at AS "createdAt" 
          FROM plans 
          ORDER BY created_at DESC
        `;
        return res.status(200).json(plans);
      }
      if (method === 'POST') {
        const { id, name, description, days, createdAt } = body;
        await sql`
          INSERT INTO plans (id, name, description, days, created_at)
          VALUES (${id}, ${name}, ${description}, ${JSON.stringify(days)}, ${createdAt || new Date().toISOString()})
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            days = EXCLUDED.days
        `;
        return res.status(200).json({ success: true });
      }
      if (method === 'DELETE') {
        await sql`DELETE FROM plans WHERE id = ${query.id}`;
        return res.status(200).json({ success: true });
      }
    }

    if (path === 'exercises') {
      if (method === 'GET') {
        const exercises = await sql`
          SELECT 
            id, 
            name, 
            muscle_group AS "muscleGroup", 
            video_url AS "videoUrl", 
            description, 
            tips, 
            is_custom AS "isCustom" 
          FROM custom_exercises
        `;
        return res.status(200).json(exercises);
      }
      if (method === 'POST') {
        const { id, name, muscleGroup, videoUrl, description, tips } = body;
        await sql`
          INSERT INTO custom_exercises (id, name, muscle_group, video_url, description, tips)
          VALUES (${id}, ${name}, ${muscleGroup}, ${videoUrl}, ${description}, ${JSON.stringify(tips || [])})
        `;
        return res.status(200).json({ success: true });
      }
    }

    res.status(404).json({ error: 'Endpoint non trovato' });
  } catch (error: any) {
    console.error('API Error:', error);
    res.status(500).json({ error: error.message });
  }
}