import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export default async function handler(req: any, res: any) {
  const { method, body } = req;

  try {
    if (method === 'GET') {
      const exercises = await sql`
        SELECT id, name, muscle_group AS "muscleGroup", video_url AS "videoUrl", 
               description, tips, is_custom AS "isCustom" 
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

    res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}