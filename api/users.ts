import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export default async function handler(req: any, res: any) {
  const { method, query, body } = req;

  try {
    if (method === 'GET') {
      const users = await sql`
        SELECT id, username, password, full_name AS "fullName", role, 
               assigned_plan_id AS "assignedPlanId", plan_history AS "planHistory", goals 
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

    res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}