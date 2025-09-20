import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Create new application
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return Response.json({ error: "Application name is required" }, { status: 400 });
    }

    const [app] = await sql`
      INSERT INTO applications (owner_id, name, description)
      VALUES (${session.user.id}, ${name}, ${description || null})
      RETURNING *
    `;

    return Response.json(app);
  } catch (error) {
    console.error("Error creating application:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Get all applications for current user
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const applications = await sql`
      SELECT 
        id,
        name,
        description,
        api_key,
        created_at,
        updated_at,
        (SELECT COUNT(*) FROM licenses WHERE application_id = applications.id) as total_keys,
        (SELECT COUNT(*) FROM licenses WHERE application_id = applications.id AND is_used = true) as used_keys,
        (SELECT COUNT(*) FROM app_users WHERE application_id = applications.id AND is_active = true) as active_users
      FROM applications 
      WHERE owner_id = ${session.user.id}
      ORDER BY created_at DESC
    `;

    return Response.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}