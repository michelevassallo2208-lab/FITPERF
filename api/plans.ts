import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export default async function handler(req: any, res: any) {
  const { method, query, body } = req;

  try {
    if (method === 'GET') {
      const plans = await sql`
        SELECT id, name, description, days, created_at AS "createdAt" 
        FROM plans ORDER BY created_at DESC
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

    res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}