import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get single application
export async function GET(request, { params: { id } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [app] = await sql`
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
      WHERE id = ${id} AND owner_id = ${session.user.id}
    `;

    if (!app) {
      return Response.json({ error: "Application not found" }, { status: 404 });
    }

    return Response.json(app);
  } catch (error) {
    console.error("Error fetching application:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Update application
export async function PUT(request, { params: { id } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description } = body;

    // Check if application exists and belongs to user
    const [existingApp] = await sql`
      SELECT id FROM applications 
      WHERE id = ${id} AND owner_id = ${session.user.id}
    `;

    if (!existingApp) {
      return Response.json({ error: "Application not found" }, { status: 404 });
    }

    const [updatedApp] = await sql`
      UPDATE applications 
      SET 
        name = ${name || null},
        description = ${description || null}
      WHERE id = ${id} AND owner_id = ${session.user.id}
      RETURNING *
    `;

    return Response.json(updatedApp);
  } catch (error) {
    console.error("Error updating application:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Delete application
export async function DELETE(request, { params: { id } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if application exists and belongs to user
    const [existingApp] = await sql`
      SELECT id FROM applications 
      WHERE id = ${id} AND owner_id = ${session.user.id}
    `;

    if (!existingApp) {
      return Response.json({ error: "Application not found" }, { status: 404 });
    }

    // Delete application (cascade will delete related licenses and users)
    await sql`
      DELETE FROM applications 
      WHERE id = ${id} AND owner_id = ${session.user.id}
    `;

    return Response.json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error("Error deleting application:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}